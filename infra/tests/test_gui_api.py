import pytest
from pydantic import ValidationError

import nomad_gui.apis as gui_apis
from nomad_gui.apis import GUIAPIEntryPoint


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
