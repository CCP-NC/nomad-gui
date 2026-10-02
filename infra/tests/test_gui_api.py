import json
import types

import pytest
from nomad.metainfo import Package
from pydantic import ValidationError

import nomad_gui.apis as gui_apis
from nomad_gui.apis import (
    GUIAPIEntryPoint,
    build_metainfo_snapshot,
    generate_config,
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
