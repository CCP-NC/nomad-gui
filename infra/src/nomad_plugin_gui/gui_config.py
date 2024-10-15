import json

from nomad.config import config

config_data = f'window.nomadConfig = {json.dumps(config.dict())};'


if __name__ == '__main__':
    print(config_data)
