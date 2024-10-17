import json

from nomad.config import config


include_filter = {
    'keycloak': {
        'realm_name': '*',
        'client_id': '*',
        'public_server_url': '*',
    },
    'services': '*'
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
                if next_data != None:
                    next[key] = filter_config(next_data, filter[key])
        return next
    if data == filter:
        return data
    return None

config_data = filter_config(config.dict(), include_filter)
config_js_string = f'window.nomadConfig = {json.dumps(config_data)};'


if __name__ == '__main__':
    print(config_js_string)
