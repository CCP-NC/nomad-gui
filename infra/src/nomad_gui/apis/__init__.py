#
# Copyright The NOMAD Authors.
#
# This file is part of NOMAD. See https://nomad-lab.eu for further info.
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.
#

import os
import os.path
import glob
import re
import hashlib
import shutil
import json
import tempfile
import urllib.parse

from fastapi import FastAPI, Request
from fastapi.responses import PlainTextResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from filelock import FileLock
from starlette.datastructures import Headers
from starlette.staticfiles import (
    StaticFiles as StarletteStaticFiles,
    NotModifiedResponse,
)
from nomad.config.models.plugins import APIEntryPoint
from nomad.config import config
from pydantic import model_validator


def is_quoted(value: str) -> bool:
    """Returns whether the given string is surrounded by quotes."""
    return len(value) >= 2 and value[0] == '"' and value[-1] == '"'


def prepare_gui_runtime_files(static_folder: str, run_gui_folder: str, root_path: str):
    """Prepare runtime GUI files once per root path, guarded by a file lock."""
    run_folder = os.path.dirname(run_gui_folder)
    os.makedirs(run_folder, exist_ok=True)

    lock_path = os.path.join(run_folder, 'gui.prepare.lock')
    stamp_path = os.path.join(run_folder, 'gui.prepare.stamp')
    stamp_value = root_path

    with FileLock(lock_path):
        if os.path.isdir(run_gui_folder) and os.path.isfile(stamp_path):
            with open(stamp_path, 'rt') as f:
                if f.read().strip() == stamp_value:
                    return

        temp_parent = tempfile.mkdtemp(prefix='gui-prep-', dir=run_folder)
        staged_gui_folder = os.path.join(temp_parent, 'gui')
        try:
            shutil.copytree(static_folder, staged_gui_folder)

            # Here we replace the placeholder `/prefix-to-replace` with
            # the actual paths that comes from the deployment configuration.
            source_file_globs = [
                '**/*.json',
                '**/*.html',
                '**/*.js',
                '**/*.js.map',
                '**/*.css',
            ]
            for source_file_glob in source_file_globs:
                source_files = glob.glob(
                    os.path.join(staged_gui_folder, source_file_glob),
                    recursive=True,
                )
                for source_file in source_files:
                    with open(source_file, 'rt', encoding='utf-8') as f:
                        file_data = f.read()
                    file_data = file_data.replace('/prefix-to-replace', root_path)
                    with open(source_file, 'wt', encoding='utf-8') as f:
                        f.write(file_data)

            shutil.rmtree(run_gui_folder, ignore_errors=True)
            os.replace(staged_gui_folder, run_gui_folder)
            with open(stamp_path, 'wt') as f:
                f.write(stamp_value)
        finally:
            shutil.rmtree(temp_parent, ignore_errors=True)


def generate_config():
    """Generates the config.js contents. Note that the output needs to be sorted to produce stable ETags."""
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
        'auth': {
            'pat_max_lifetime': '*',
        },
        'services': '*',
        'oasis': {'terms_of_service_url': '*'},
        'actions': '*',
        'ui': {'unit_systems': '*', 'north_base': '*', 'entry': {'server_layouts': '*'}},
        'north': {'enabled': '*', 'enable_new_hub_api': '*'},
        'temporal': {'enabled': '*'},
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
    config_data['ui']['unit_systems'] = {
        'items': unit_systems,
        'selected': config.ui.unit_systems.selected,
    }
    config_js_string = (
        f'window.nomadConfig = {json.dumps(config_data, sort_keys=True)};'
    )

    return config_js_string


def generate_metainfo():
    """
    Generates a metainfo.js file provides the user a static local snapshot of the most
    recent metainfo registered on the server. It should ideally use the same format as the
    metainfo that will be stored in MongoDB for remote access.

    Note that the output needs to be sorted to produce stable ETags.
    """
    from nomad.datamodel import all_metainfo_packages

    definition_dict = {}

    # Get all metainfo packages serialized as dict
    env = all_metainfo_packages().m_to_dict(with_meta=True, stable_references=True)

    def minify(definition):
        defcopy = definition.copy()

        # TODO: these are dropped for now, but some may be needed in the GUI.
        defcopy.pop('categories', None)
        defcopy.pop('category_definitions', None)
        defcopy.pop('extends_base_section', None)
        defcopy.pop('attributes', None)
        defcopy.pop('m_def_id', None)
        defcopy.pop('definition_id', None)
        defcopy.pop('m_parent_index', None)
        defcopy.pop('m_parent_sub_section', None)

        # Minify section_definitions (packages contain a list of section definitions)
        if section_definitions := defcopy.pop('section_definitions', None):
            minified_section_definitions = []
            for section_definition in section_definitions:
                # Skip parser-specific definitions: these should be deprecated
                if section_definition['name'].startswith('x_'):
                    continue
                minified_section_definitions.append(section_definition['m_def'])
            if minified_section_definitions:
                defcopy['section_definitions'] = minified_section_definitions

        # Minify quantities (sections contain a list of quantities stored in-place)
        if quantities := defcopy.pop('quantities', None):
            minified_quantities = []
            for quantity in quantities:
                # Skip parser-specific definitions: these should be deprecated
                if quantity['name'].startswith('x_'):
                    continue
                minified_quantities.append(minify(quantity))
            if minified_quantities:
                defcopy['quantities'] = minified_quantities

        # Minify sub sections (sectons contain a list of sub sections, stored as
        # references to other definitions)
        if sub_sections := defcopy.pop('sub_sections', None):
            minified_sub_sections = []
            for sub_section in sub_sections:
                # Skip parser-specific definitions: these should be deprecated
                if sub_section['name'].startswith('x_'):
                    continue
                minified_sub_section = {
                    'name': sub_section['name'],
                    'sub_section': sub_section['sub_section'],
                }
                if (description := sub_section.get('description')) is not None:
                    minified_sub_section['description'] = description
                if (repeats := sub_section.get('repeats')) is not None:
                    minified_sub_section['repeats'] = repeats
                minified_sub_sections.append(minified_sub_section)
            if minified_sub_sections:
                defcopy['sub_sections'] = minified_sub_sections

        return defcopy

    # Traverse through all defintions and store a minified version in the definition_dict
    def traverse_and_store(definition):
        """Recursively traverses a definition and stores it and its children."""

        if definition['name'].startswith('x_'):
            return

        # Recurse into section_definitions
        for section_def in definition.get('section_definitions', []):
            traverse_and_store(section_def)

        # Store the definition itself after the children to ensure that all referenced
        # definitions are stored before the parent definition
        m_def = definition.get('m_def')
        if m_def:
            minified = minify(definition)
            definition_dict[m_def] = minified

    packages = env.get('packages', [])
    for package in packages:
        traverse_and_store(package)

    return f'window.nomadMetainfo = {json.dumps(definition_dict, sort_keys=True)};'


class GUIAPIEntryPoint(APIEntryPoint):
    public_base_path: str | None = None
    """Optional public URL path for the GUI, independent of its API mount."""

    @model_validator(mode='before')
    @classmethod
    def public_base_path_must_be_an_absolute_path(cls, values):
        public_base_path = values.get('public_base_path')
        if public_base_path is None:
            return values

        if not isinstance(public_base_path, str):
            raise ValueError('public_base_path must be an absolute URL path')

        if (
            not public_base_path.startswith('/')
            or public_base_path.startswith('//')
            or urllib.parse.quote(public_base_path, safe='/') != public_base_path
            or any(segment in {'.', '..'} for segment in public_base_path.split('/'))
        ):
            raise ValueError('public_base_path must be an absolute URL path')

        values['public_base_path'] = public_base_path.rstrip('/') or '/'
        return values

    def get_public_base_path(self, api_base_path: str | None = None) -> str:
        """Return the public GUI URL, defaulting to the internal API mount."""
        if self.public_base_path:
            return self.public_base_path

        return self.get_api_mount_path(api_base_path)

    def get_api_mount_path(self, api_base_path: str | None = None) -> str:
        """Return the path where NOMAD mounts this GUI API entry point."""
        api_base_path = api_base_path or config.services.api_base_path
        return f"{api_base_path.rstrip('/')}/{self.prefix}"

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
            etag_re = r'^(W/)?"?([^"]*)"?$'

            def is_not_modified(
                self, response_headers: Headers, request_headers: Headers
            ) -> bool:
                try:
                    if_none_match = request_headers['if-none-match']
                    match = re.match(self.etag_re, if_none_match)
                    if match:
                        if_none_match = match.group(2)
                    etag = response_headers['etag']

                    if is_quoted(etag):
                        etag = etag[1:-1]

                    if if_none_match == etag:
                        return True
                except KeyError:
                    pass

                return super().is_not_modified(response_headers, request_headers)

            async def get_response(self, path: str, scope):
                """This method is called when serving dynamically created files."""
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

                request_headers = Headers(scope=scope)
                if self.is_not_modified(response.headers, request_headers):
                    return NotModifiedResponse(response.headers)

                return response

        public_base_path = self.get_public_base_path()
        api_mount_path = self.get_api_mount_path()

        # Create a copy of the static gui build that has the default base path replaced
        # with the configured base path
        static_folder = os.path.abspath(
            os.path.join(os.path.dirname(__file__), 'static')
        )

        run_gui_folder = os.path.join(config.fs.working_directory, 'run', 'gui')
        prepare_gui_runtime_files(
            static_folder=static_folder,
            run_gui_folder=run_gui_folder,
            root_path=public_base_path,
        )

        # NOMAD mounts this app at the API entry-point path. Its FastAPI root_path
        # must therefore remain that internal mount, even when clients access the
        # GUI through a separate public URL path.
        app = FastAPI(
            root_path=api_mount_path, title=self.name, description=self.description
        )
        app.mount('/', GUIFiles(directory=run_gui_folder), name='static')

        # Return the index.html for all routes that do not match a file to make the react
        # SPA work
        @app.exception_handler(404)
        async def custom_404_handler(_, __):
            return FileResponse(os.path.join(run_gui_folder, 'index.html'))

        @app.middleware('http')
        async def add_header(request: Request, call_next):
            """This middleware adds Cache-Control headers and ensures that the proper
            Etags are set. Note that the etags that starlette produces do not follow the
            RFC, because they are not wrapped in double quotes as the RFC specifies. Nginx
            considers them weak etags and will strip these if gzip is enabled. For more
            info see: https://github.com/Kludex/starlette/issues/2298
            """
            response = await call_next(request)
            path = request.scope['path']

            # Ensure etag is quoted
            etag = response.headers.get('etag')
            if etag and not is_quoted(etag):
                etag = f'"{etag}"'
                response.headers['etag'] = etag

            # 1. HTML code are always revalidated. This ensures that the user always gets
            # the latest version of the GUI
            if path.endswith('.html') or path == '/':
                response.headers['Cache-Control'] = 'no-cache, must-revalidate'
            # 2. Dynamically generated files are cached for 1 week. TODO: for some reason
            # the ETags change and we need to use time-based caching. Ideally these files
            # would only use ETag-based caching.
            elif etag == f'"{config_etag}"' or etag == f'"{metainfo_etag}"':
                response.headers['Cache-Control'] = (
                    f'max-age={60 * 60 * 24 * 7}, must-revalidate'
                )
            # 3. All other static assets are cached aggressively: react production builds
            # include a hash in the filename, and thus the same version can be cached
            # forever without revalidation.
            else:
                response.headers['Cache-Control'] = (
                    f'max-age={60 * 60 * 24 * 365}, immutable'
                )

            return response

        # Allow the GUI to be used from any origin
        app.add_middleware(
            CORSMiddleware,
            allow_origins=['*'],
            allow_credentials=True,
            allow_methods=['*'],
            allow_headers=['*'],
        )

        return app


gui_api = GUIAPIEntryPoint(
    name='The NOMAD GUI',
    description='The NOMAD graphical user interface. This API serves the static files from the production build of the GUI.',
    prefix='gui/v2',
)
