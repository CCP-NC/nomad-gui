import config from '../config'
import {getAbsoluteUrl} from './utils'

const host = config.services.api_host
const port = config.services.api_port
const https = config.services.https
const basePath = config.services.api_base_path?.replace(/\/+$/, '') ?? ''
const docsUrl = (
  config.documentation?.url ?? 'https://docs.nomad-lab.eu'
).replace(/\/+$/, '')

export const ENV = {
  MODE: import.meta.env.MODE,
  BASE_URL: import.meta.env.BASE_URL,
  LOAD_MORE_PAGE_SIZE: parseInt(import.meta.env.VITE_LOAD_MORE_PAGE_SIZE),
  SITE_URL: getAbsoluteUrl(host, port, https, basePath),
  API_URL: getAbsoluteUrl(host, port, https, `${basePath}/api/v1`),
  H5GROVE_URL: getAbsoluteUrl(host, port, https, `${basePath}/h5grove`),
  DOCS_URL: docsUrl,
}
