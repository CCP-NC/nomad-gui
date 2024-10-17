import config from '../config'

export const ENV = {
  MODE: import.meta.env.MODE,
  BASE_URL: import.meta.env.BASE_URL,
  MOCKED_API_LATENCY: import.meta.env.VITE_USE_MOCKED_API_LATENCY_MS,
  USE_MOCKED_API: import.meta.env.VITE_USE_MOCKED_API === 'true',
  LOAD_MORE_PAGE_SIZE: parseInt(import.meta.env.VITE_LOAD_MORE_PAGE_SIZE),
  API_URL: '', // will be set later
}

if (ENV.USE_MOCKED_API) {
  ENV.API_URL = import.meta.env.VITE_MOCKED_API_URL
} else {
  ENV.API_URL = `${config.services.https ? 'https' : 'http'}://${
    config.services.api_host
  }:${config.services.api_port}${config.services.api_base_path?.replace(
    /\/$/,
    '',
  )}/api/v1`
}
