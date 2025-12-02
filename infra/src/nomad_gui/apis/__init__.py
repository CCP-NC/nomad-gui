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
    '''Generates the metainfo.js content. Note that the output needs to be sorted to
    produce stable ETags.'''
    from nomad.datamodel import all_metainfo_packages
    from nomad.utils import deep_get

    definition_dict = {}

    # Get all metainfo packages serialized as dict
    env = all_metainfo_packages().m_to_dict(with_meta=True, with_def_id=True)


    def find_definition_id(path: str):
        path_parts = path[1:].split('/')
        path_parts = [int(part) if part.isdigit() else part for part in path_parts]
        return deep_get(env, *path_parts)['definition_id']


    def minify(definition):
        defcopy = definition.copy()
        defcopy.pop('categories', None)
        defcopy.pop('extends_base_section', None)

        # TODO: Which of these are actually needed?
        # del defcopy['m_def']
        del defcopy['m_def_id']
        del defcopy['definition_id']
        del defcopy['m_parent_index']
        del defcopy['m_parent_sub_section']

        # Convert base section paths to ids
        if base_sections := defcopy.get('base_sections'):
            defcopy['base_sections'] = [find_definition_id(path) for path in base_sections]

        # Convert sub_section path to id
        if sub_section := defcopy.get('sub_section'):
            defcopy['sub_section'] = find_definition_id(sub_section)

        # Convert reference path to id
        if type_info := defcopy.get('type'):
            if type_info.get('type_kind') == 'reference':
                type_info['type_data'] = find_definition_id(type_info['type_data'])

        # Minify quantities
        if quantities := defcopy.get('quantities'):

            minified_quantities = []
            for quantity in quantities:

                # Skip parser-specific definitions: these should be deprecated
                if quantity['name'].startswith('x_'):
                    continue

                minified_quantities.append(minify(quantity))
            defcopy['quantities'] = minified_quantities

        # Minify sub sections
        if sub_sections := defcopy.get('sub_sections'):
            minified_sub_sections = []
            for sub_section in sub_sections:
                # Skip parser-specific definitions: these should be deprecated
                if sub_section['name'].startswith('x_'):
                    continue
                minified_sub_sections.append(minify(sub_section))
            defcopy['sub_sections'] = minified_sub_sections

        return defcopy

    # Loop through packages
    for package in env["packages"]:

        # Loop through all definitions in the package and store a minified version in the
        # definition_dict
        for definition in package["section_definitions"]:

            # Skip parser-specific definitions: these should be deprecated
            if definition['name'].startswith('x_'):
                continue

            # Remove top
            minified = minify(definition)
            definition_dict[definition["definition_id"]] = minified

    return f'window.nomadMetainfo = {json.dumps(definition_dict, sort_keys=True)};'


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
