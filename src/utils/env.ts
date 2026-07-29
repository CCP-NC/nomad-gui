import config from '../config'
import {getAbsoluteUrl} from './utils'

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
  const port = config.services.api_port
  const https = config.services.https
  const basePath = config.services.api_base_path?.replace(/\/+$/, '') ?? ''
  ENV.SITE_URL = getAbsoluteUrl(host, port, https, basePath)
  ENV.API_URL = getAbsoluteUrl(host, port, https, `${basePath}/api/v1`)
  ENV.H5GROVE_URL = getAbsoluteUrl(host, port, https, `${basePath}/h5grove`)
}
