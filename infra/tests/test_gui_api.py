import json
import types

import pytest
from fastapi.testclient import TestClient
from nomad.metainfo import Package
from pydantic import ValidationError

import nomad_gui.apis as gui_apis
from nomad_gui.apis import (
    GUIAPIEntryPoint,
    build_metainfo_snapshot,
    generate_config,
    prepare_gui_runtime_files,
    resolve_plugin_packages,
)


def test_public_base_path_defaults_to_api_mount():
    entry_point = GUIAPIEntryPoint(prefix='gui/v2')

    assert (
        entry_point.get_public_base_path('/prod/v1/develop')
        == '/prod/v1/develop/gui/v2'
    )


def test_public_base_path_overrides_the_internal_api_mount():
    entry_point = GUIAPIEntryPoint(prefix='gui/v2', public_base_path='/develop/')

    assert entry_point.public_base_path == '/develop'
    assert entry_point.get_public_base_path('/prod/v1/develop') == '/develop'
    assert entry_point.get_api_mount_path('/prod/v1/develop') == '/prod/v1/develop/gui/v2'


def test_load_uses_internal_mount_and_public_runtime_path(monkeypatch, tmp_path):
    entry_point = GUIAPIEntryPoint(
        name='Test GUI', prefix='gui/v2', public_base_path='/develop'
    )
    prepared_paths = []

    def prepare_runtime_files(*, static_folder, run_gui_folder, root_path):
        prepared_paths.append(root_path)
        tmp_path.joinpath('run', 'gui').mkdir(parents=True)

    monkeypatch.setattr(gui_apis.config.services, 'api_base_path', '/prod/v1/develop')
    monkeypatch.setattr(gui_apis.config.fs, 'working_directory', str(tmp_path))
    monkeypatch.setattr(gui_apis, 'generate_config', lambda: '')
    monkeypatch.setattr(gui_apis, 'generate_metainfo', lambda: '')
    monkeypatch.setattr(gui_apis, 'prepare_gui_runtime_files', prepare_runtime_files)

    app = entry_point.load()

    assert app.root_path == '/prod/v1/develop/gui/v2'
    assert prepared_paths == ['/develop']


def test_load_never_caches_html_permanently(monkeypatch, tmp_path):
    entry_point = GUIAPIEntryPoint(name='Test GUI', prefix='gui/v2')

    def prepare_runtime_files(*, static_folder, run_gui_folder, root_path):
        assets_folder = tmp_path / 'run' / 'gui' / 'assets'
        assets_folder.mkdir(parents=True)
        assets_folder.parent.joinpath('index.html').write_text('<html></html>')
        assets_folder.joinpath('index-abc.js').write_text('')

    monkeypatch.setattr(gui_apis.config.services, 'api_base_path', '/prod/v1/develop')
    monkeypatch.setattr(gui_apis.config.fs, 'working_directory', str(tmp_path))
    monkeypatch.setattr(gui_apis, 'generate_config', lambda: '')
    monkeypatch.setattr(gui_apis, 'generate_metainfo', lambda: '')
    monkeypatch.setattr(gui_apis, 'prepare_gui_runtime_files', prepare_runtime_files)

    client = TestClient(entry_point.load())
    base = '/prod/v1/develop/gui/v2'
    revalidate = 'no-cache, must-revalidate'

    for path in ['/', '/select-gui', '/projects/abc/files/data.csv', '/index.html']:
        response = client.get(f'{base}{path}')
        assert response.status_code == 200
        assert response.headers['cache-control'] == revalidate

    etag = client.get(f'{base}/index.html').headers['etag']
    response = client.get(f'{base}/index.html', headers={'if-none-match': etag})
    assert response.status_code == 304
    assert response.headers['cache-control'] == revalidate

    response = client.get(f'{base}/assets/index-abc.js')
    assert response.headers['cache-control'] == f'max-age={60 * 60 * 24 * 365}, immutable'


@pytest.mark.parametrize(
    'root_path, expected_html, expected_js',
    [
        ('/', '<script src="/config.js"></script>', 'basepath:``'),
        ('/develop', '<script src="/develop/config.js"></script>', 'basepath:`/develop`'),
    ],
)
def test_prepare_gui_runtime_files_replaces_prefix(
    tmp_path, root_path, expected_html, expected_js
):
    static_folder = tmp_path / 'static'
    static_folder.mkdir()
    static_folder.joinpath('index.html').write_text(
        '<script src="/prefix-to-replace/config.js"></script>'
    )
    static_folder.joinpath('index.js').write_text('basepath:`/prefix-to-replace`')
    run_gui_folder = tmp_path / 'run' / 'gui'

    prepare_gui_runtime_files(
        static_folder=str(static_folder),
        run_gui_folder=str(run_gui_folder),
        root_path=root_path,
    )

    assert run_gui_folder.joinpath('index.html').read_text() == expected_html
    assert run_gui_folder.joinpath('index.js').read_text() == expected_js


@pytest.mark.parametrize('public_base_path', ['develop', '//develop', '/a path', '/../develop'])
def test_public_base_path_must_be_an_absolute_safe_path(public_base_path):
    with pytest.raises(ValidationError, match='public_base_path must be an absolute URL path'):
        GUIAPIEntryPoint(prefix='gui/v2', public_base_path=public_base_path)


def test_metainfo_snapshot_keeps_compact_categories():
    snapshot = build_metainfo_snapshot(
        {
            'packages': [
                {
                    'name': 'pkg',
                    'm_def': 'pkg@1',
                    'section_definitions': [
                        {
                            'name': 'BasicEln',
                            'm_def': 'pkg.BasicEln@1',
                            'label': 'Basic ELN',
                            'categories': ['pkg.BasicElnCategory@1'],
                            'base_sections': ['pkg.EntryData@1'],
                            'quantities': [],
                            'sub_sections': [],
                            'extends_base_section': False,
                            'm_def_id': 'drop-me',
                        }
                    ],
                    'category_definitions': [
                        {
                            'name': 'BasicElnCategory',
                            'm_def': 'pkg.BasicElnCategory@1',
                            'label': 'Basic ELN',
                            'categories': ['pkg.EntryDataCategory@1'],
                        },
                        {
                            'name': 'EntryDataCategory',
                            'm_def': 'pkg.EntryDataCategory@1',
                            'categories': [],
                        },
                    ],
                }
            ]
        }
    )

    assert snapshot['pkg.BasicEln@1']['label'] == 'Basic ELN'
    assert snapshot['pkg.BasicEln@1']['categories'] == ['pkg.BasicElnCategory@1']
    assert 'm_def_id' not in snapshot['pkg.BasicEln@1']
    assert 'extends_base_section' not in snapshot['pkg.BasicEln@1']
    assert snapshot['pkg.BasicElnCategory@1']['label'] == 'Basic ELN'
    assert snapshot['pkg.BasicElnCategory@1']['categories'] == [
        'pkg.EntryDataCategory@1'
    ]
    assert snapshot['pkg@1']['category_definitions'] == [
        'pkg.BasicElnCategory@1',
        'pkg.EntryDataCategory@1',
    ]
    assert 'categories' not in snapshot['pkg.EntryDataCategory@1']



def test_resolve_plugin_packages():
    class_based = Package(name='plugin_a.schema_packages.schema')
    custom_name = Package(name='detached_schema')
    core = Package(name='nomad.datamodel.metainfo.basesections')
    borrowed_prefix = Package(name='plugin_a.not_a_module')
    packages = [class_based, custom_name, core, borrowed_prefix]

    modules = {
        'plugin_a.schema_packages.schema': types.ModuleType('schema'),
        'nomad.datamodel.metainfo.basesections': types.ModuleType('basesections'),
    }
    schema_entry_points = [
        types.SimpleNamespace(load=lambda: custom_name, plugin_package='plugin_b')
    ]

    owners = resolve_plugin_packages(
        packages, ['plugin_a', 'plugin_b'], schema_entry_points, modules
    )

    assert owners == {class_based: 'plugin_a', custom_name: 'plugin_b'}


def test_generate_config_exposes_documentation_url(monkeypatch):
    monkeypatch.setattr(
        gui_apis.config.documentation, 'url', 'https://docs.example.org/1.4.3'
    )

    config_js = generate_config()
    prefix, suffix = 'window.nomadConfig = ', ';'
    assert config_js.startswith(prefix) and config_js.endswith(suffix)
    config_data = json.loads(config_js[len(prefix) : -len(suffix)])

    assert config_data['documentation'] == {'url': 'https://docs.example.org/1.4.3'}


@pytest.mark.parametrize('enabled', [True, False])
def test_generate_config_exposes_dashboards_enabled(monkeypatch, enabled):
    monkeypatch.setattr(gui_apis.config.dashboards, 'enabled', enabled)
    monkeypatch.setattr(gui_apis.config.dashboards, 'frame_ancestors', ['x.yz'])

    config_js = generate_config()
    prefix, suffix = 'window.nomadConfig = ', ';'
    config_data = json.loads(config_js[len(prefix) : -len(suffix)])

    assert config_data['dashboards'] == {'enabled': enabled}


@pytest.mark.parametrize('enabled', [True, False])
def test_generate_config_exposes_datacite_enabled(monkeypatch, enabled):
    monkeypatch.setattr(gui_apis.config.datacite, 'enabled', enabled)
    monkeypatch.setattr(gui_apis.config.datacite, 'user', 'datacite-user')

    config_js = generate_config()
    prefix, suffix = 'window.nomadConfig = ', ';'
    config_data = json.loads(config_js[len(prefix) : -len(suffix)])

    assert config_data['datacite'] == {'enabled': enabled}
