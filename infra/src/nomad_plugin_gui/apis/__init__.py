from nomad.config.models.plugins import APIEntryPoint
from nomad.config import config


class GUIAPIEntryPoint(APIEntryPoint):
    def load(self):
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
        from nomad.datamodel import all_metainfo_packages
        from nomad.cli.dev import _generate_metainfo
        from nomad_plugin_gui.gui_config import config_js_string
        metainfo_string = f'window.nomadMetainfo = {json.dumps(_generate_metainfo(all_metainfo_packages()))};'

        config_etag = hashlib.md5(
            config_js_string.encode(), usedforsecurity=False
        ).hexdigest()
        metainfo_etag = hashlib.md5(
            metainfo_string.encode(), usedforsecurity=False
        ).hexdigest()

        class GUIFiles(StarletteStaticFiles):
            # Simple wrapper for Starlette that formats the ETags correctly:
            # https://github.com/Kludex/starlette/issues/2298 The proble is that without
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

                    if etag.startswith('"') and etag.endswith('"'):
                        etag = etag[1:-1]

                    if if_none_match == etag:
                        return True
                except KeyError:
                    pass

                return super().is_not_modified(response_headers, request_headers)

            @staticmethod
            def _quote_etag_value(etag: str | None) -> str | None:
                if not etag:
                    return etag
                # Ensure strong ETag format: "value"
                if not (etag.startswith('"') and etag.endswith('"')):
                    etag = f'"{etag}"'
                return etag

            def file_response(
                self,
                full_path: os.PathLike,
                stat_result: os.stat_result,
                scope: Scope,
                status_code: int = 200,
            ) -> Response:
                '''This method is called when serving static files from disk: we need to fix ETags for them.
                '''
                response = super().file_response(full_path, stat_result, scope, status_code)
                if "etag" in response.headers:
                    response.headers["etag"] = GUIFiles._quote_etag_value(response.headers["etag"])

                return response

            async def get_response(self, path: str, scope):
                '''This method is called when serving dynamicall created files: we need to fix ETags for them.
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

                etag = response.headers.get("etag")
                if etag:
                    response.headers["etag"] = self._quote_etag_value(etag)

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
    description='The new NOMAD GUI. This API serves the static files of the build GUI.',
    prefix='gui/v2',
)
