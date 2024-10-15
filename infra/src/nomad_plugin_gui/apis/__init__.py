from nomad.config.models.plugins import APIEntryPoint
from nomad.config import config


class GUIAPIEntryPoint(APIEntryPoint):
    def load(self):
        import os
        import os.path
        import glob

        from fastapi import FastAPI
        from fastapi.staticfiles import StaticFiles

        root_path = f'{config.services.api_base_path}/{self.prefix}'

        static_folder = os.path.abspath(
            os.path.join(os.path.dirname(__file__), 'static')
        )

        # replace base path in all GUI files
        source_file_globs = [
            '**/*.json',
            '**/*.html',
            '**/*.js',
            '**/*.js.map',
            '**/*.css',
        ]
        for source_file_glob in source_file_globs:
            source_files = glob.glob(
                os.path.join(static_folder, source_file_glob), recursive=True
            )
            for source_file in source_files:
                with open(source_file, 'rt') as f:
                    file_data = f.read()
                file_data = file_data.replace('/prefix-to-replace', root_path)
                with open(source_file, 'wt') as f:
                    f.write(file_data)

        # create the app and mount the static files
        app = FastAPI(
            root_path=root_path, title=self.name, description=self.description
        )
        app.mount('/', StaticFiles(directory=static_folder), name='static')
        return app


gui_api = GUIAPIEntryPoint(
    name='The NOMAD GUI',
    description='The new NOMAD GUI. This API serves the static files of the build GUI.',
    prefix='ui',
)
