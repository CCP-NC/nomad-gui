import config from '../config'

export const ENV = {
  MODE: import.meta.env.MODE,
  BASE_URL: import.meta.env.BASE_URL,
  MOCKED_API_LATENCY: import.meta.env.VITE_USE_MOCKED_API_LATENCY_MS,
  USE_MOCKED_API: import.meta.env.VITE_USE_MOCKED_API === 'true',
  LOAD_MORE_PAGE_SIZE: parseInt(import.meta.env.VITE_LOAD_MORE_PAGE_SIZE),
  SITE_URL: '', // will be set later
  API_URL: '', // will be set later
  H5GROVE_URL: '', // will be set later
}

if (ENV.USE_MOCKED_API) {
  ENV.API_URL = import.meta.env.VITE_MOCKED_API_URL
} else {
  const host = config.services.api_host
  const basePath = config.services.api_base_path?.replace(/\/+$/, '')
  if (config.services.https) {
    ENV.SITE_URL = `https://${host}${basePath}`
    ENV.API_URL = `https://${host}${basePath}/api/v1`
    ENV.H5GROVE_URL = `https://${host}${basePath}/h5grove`
  } else {
    const port = config.services.api_port
    ENV.SITE_URL = `http://${host}:${port}${basePath}`
    ENV.API_URL = `http://${host}:${port}${basePath}/api/v1`
    ENV.H5GROVE_URL = `http://${host}:${port}${basePath}/h5grove`
  }
}
