import os
import os.path
import glob
import re
import hashlib
import shutil
import json

from fastapi import FastAPI
from fastapi.responses import PlainTextResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from starlette.types import Scope
from starlette.responses import Response
from starlette.datastructures import Headers
from starlette.staticfiles import (
    StaticFiles as StarletteStaticFiles,
    NotModifiedResponse,
)
from nomad.config.models.plugins import APIEntryPoint
from nomad.config import config


def normalize_etag(headers: Headers) -> None:
    '''Ensure that the ETag header is properly quoted.
    '''
    etag = headers.get('etag')
    if not etag:
        return
    if not is_quoted(etag):
        etag = f'"{etag}"'
        headers['etag'] = etag


def is_quoted(value: str) -> bool:
    '''Returns whether the given string is surrounded by quotes.
    '''
    return len(value) >= 2 and value[0] == '"' and value[-1] == '"'

def generate_config():
    '''Generates the config.js contents. Note that the output needs to be sorted to produce stable ETags.'''
    from nomad.config import config

    include_filter = {
        'keycloak': {
            'realm_name': '*',
            'client_id': '*',
            'public_server_url': '*',
        },
        'meta': {
            'description': '*',
            'footer_links': '*',
        },
        'services': '*',
        'ui': {
        'unit_systems': '*',
        'north_base': '*'
        },
        'north': {
        'enabled': '*'
        },
        'temporal': {
        'enabled': '*'
        },
    }

    def filter_config(data, filter):
        if filter == '*':
            return data
        if not filter:
            return None
        if isinstance(data, dict):
            next = {}
            for key in filter:
                if key in data:
                    next_data = data.get(key)
                    if next_data is not None:
                        next[key] = filter_config(next_data, filter[key])
            return next
        if data == filter:
            return data
        return None

    config_data = filter_config(config.dict(), include_filter)

    # Add a filtered list of unit systems
    unit_systems = []
    for key, value in config.ui.unit_systems.filtered_items():
        unit_system = value.dict()
        unit_system.update({'id': key})
        unit_systems.append(unit_system)
    config_data['ui']['unit_systems'] = {'items': unit_systems, 'selected': config.ui.unit_systems.selected}
    config_js_string = f'window.nomadConfig = {json.dumps(config_data, sort_keys=True)};'

    return config_js_string

def generate_metainfo():
    '''Generates the metainfo.js content. Note that the output needs to be sorted to produce stable ETags.'''
    from nomad.datamodel import all_metainfo_packages
    from nomad.cli.dev import _generate_metainfo

    return f'window.nomadMetainfo = {json.dumps(_generate_metainfo(all_metainfo_packages()), sort_keys=True)};'


class GUIAPIEntryPoint(APIEntryPoint):
    def load(self):
        config_js_string = generate_config()
        metainfo_string = generate_metainfo()
        config_etag = hashlib.md5(
            config_js_string.encode(), usedforsecurity=False
        ).hexdigest()
        metainfo_etag = hashlib.md5(
            metainfo_string.encode(), usedforsecurity=False
        ).hexdigest()

        class GUIFiles(StarletteStaticFiles):
            # Simple wrapper for Starlette that formats the ETags correctly:
            # https://github.com/Kludex/starlette/issues/2298 The problem is that without
            # the correct ETag formatting, nginx may completely drop the ETag values
            # leading to caching not working at all in production builds.
            etag_re = r'^(W/)?"?([^"]*)"?$'

            def is_not_modified(
                self, response_headers: Headers, request_headers: Headers
            ) -> bool:
                try:
                    if_none_match = request_headers["if-none-match"]
                    match = re.match(self.etag_re, if_none_match)
                    if match:
                        if_none_match = match.group(2)
                    etag = response_headers["etag"]

                    if is_quoted(etag):
                        etag = etag[1:-1]

                    if if_none_match == etag:
                        return True
                except KeyError:
                    pass

                return super().is_not_modified(response_headers, request_headers)


            def file_response(
                self,
                full_path: os.PathLike,
                stat_result: os.stat_result,
                scope: Scope,
                status_code: int = 200,
            ) -> Response:
                '''This method is called when serving static files from disk.
                '''
                response = super().file_response(full_path, stat_result, scope, status_code)
                normalize_etag(response.headers)

                return response

            async def get_response(self, path: str, scope):
                '''This method is called when serving dynamically created files.
                '''
                if path == 'metainfo.js':
                    response = PlainTextResponse(
                        metainfo_string,
                        media_type='application/javascript',
                        headers={'etag': metainfo_etag},
                    )
                elif path == 'config.js':
                    response = PlainTextResponse(
                        config_js_string,
                        media_type='application/javascript',
                        headers={'etag': config_etag},
                    )
                else:
                    response = await super().get_response(path, scope)

                normalize_etag(response.headers)

                request_headers = Headers(scope=scope)
                if self.is_not_modified(response.headers, request_headers):
                    return NotModifiedResponse(response.headers)

                return response

        root_path = f'{config.services.api_base_path}/{self.prefix}'

        # Create a copy of the static gui build that has the default base path replaced
        # with the configured base path
        static_folder = os.path.abspath(
            os.path.join(os.path.dirname(__file__), 'static')
        )

        run_gui_folder = os.path.join(config.fs.working_directory, 'run', 'gui')
        if not os.path.exists(run_gui_folder):
            os.makedirs(run_gui_folder)

        shutil.rmtree(run_gui_folder, ignore_errors=True)
        shutil.copytree(static_folder, run_gui_folder, dirs_exist_ok=True)

        source_file_globs = [
            '**/*.json',
            '**/*.html',
            '**/*.js',
            '**/*.js.map',
            '**/*.css',
        ]
        for source_file_glob in source_file_globs:
            source_files = glob.glob(
                os.path.join(run_gui_folder, source_file_glob), recursive=True
            )
            for source_file in source_files:
                with open(source_file, 'rt') as f:
                    file_data = f.read()
                file_data = file_data.replace('/prefix-to-replace', root_path)
                with open(source_file, 'wt') as f:
                    f.write(file_data)

        # Create the app and mount the static files
        app = FastAPI(
            root_path=root_path, title=self.name, description=self.description
        )
        app.mount('/', GUIFiles(directory=run_gui_folder), name='static')

        # Return the index.html for all routes that do not match a file to make the react
        # SPA work
        @app.exception_handler(404)
        async def custom_404_handler(_, __):
            return FileResponse(os.path.join(run_gui_folder, 'index.html'))

        # Allow the GUI to be used from any origin
        app.add_middleware(
            CORSMiddleware,
            allow_origins=['*'],
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

        return app


gui_api = GUIAPIEntryPoint(
    name='The NOMAD GUI',
    description='The NOMAD graphical user interface. This API serves the static files from the production build of the GUI.',
    prefix='gui/v2',
)
