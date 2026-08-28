import {useQuery} from '@tanstack/react-query'

import {getAppOptions, getAppsOptions} from '../api/appQueries'
import useApi from '../api/useApi'
import {Filter} from '../legacy/components/search/Filter'
import {App} from '../models/configModels'
import {MetadataRequired} from '../models/graphRequestModels'

export interface AppModel extends App {
  id: string
  required?: MetadataRequired
}

export interface AppApiModel {
  app: AppModel
  search_quantities: unknown[]
}

export interface AppHookModel {
  app: AppModel
  searchQuantities: {[key: string]: Filter}
}

export interface AppHookResponse {
  app?: AppHookModel
  error?: string
}

export interface AppsApiResponse {
  [key: string]: AppModel
}

export interface AppsHookResponse {
  apps?: AppsApiResponse
  error?: string
  loading?: boolean
}

/**
 * Hook for retrieving data for a specific app. Deals with fetching app data from the API,
 * caching, and mutating the response into a more usable format.
 *
 * @param {string} appPath - The path to the app to retrieve data for.
 */
export const useApp = (appPath: string) => {
  const api = useApi()
  return useQuery(getAppOptions(api, appPath))
}

/**
 * Hook for retrieving data for all apps. Deals with fetching apps data from the API,
 * caching, and mutating the response into a more usable format.
 */
export const useApps = () => {
  const api = useApi()
  return useQuery(getAppsOptions(api))
}
