import {useEffect, useState} from 'react'

import {Filter} from '../legacy/components/search/Filter'
import {defaultFilterData} from '../legacy/components/search/FilterRegistry'
import {App} from '../models/configModels'
import useApi from './useApi'

export interface AppModel extends App {
  id: string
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
 * Custom hook to retrieve data for a specific app from the API.
 *
 * @param {string} appPath - The path to the app to retrieve data for.
 *
 * This hook uses the `useApi` hook to get the API instance and fetches the app data using the `app` method of the API.
 * The response is then processed and stored in the `appResponse` state.
 *
 * The hook returns the `appResponse` state, which contains the app data and search quantities.
 */
export const useApp = (appPath: string) => {
  const api = useApi()
  const [appResponse, setAppResponse] = useState<AppHookResponse>({})

  useEffect(() => {
    if (!api) return
    api
      .app(appPath)
      .then((response: unknown) => {
        const typedResponse = response as AppApiModel
        setAppResponse({
          app: {
            app: typedResponse.app,
            searchQuantities: {
              ...Object.entries(typedResponse.search_quantities).reduce(
                (acc, [key, def]) => {
                  acc[key] = new Filter(undefined, def, undefined)
                  return acc
                },
                {} as {[key: string]: Filter},
              ),
              ...defaultFilterData,
            },
          },
          error: undefined,
        })
      })
      .catch((error) => {
        setAppResponse({
          app: undefined,
          error: `Error in loading App data: ${error.message}`,
        })
      })
  }, [api, appPath])

  return appResponse
}

/**
 * Custom hook to retrieve data for all apps from the API.
 *
 * @returns {AppsHookResponse | null} The response containing all apps data, or null if the data is not yet available.
 *
 * This hook uses the `useApi` hook to get the API instance and fetches the apps data using the `apps` method of the API.
 * The response is then processed and stored in the `appsResponse` state.
 *
 * The hook returns the `appsResponse` state, which contains the apps data mapped by their IDs.
 */
export const useApps = () => {
  const api = useApi()
  const [appsResponse, setAppsResponse] = useState<AppsHookResponse>({
    loading: true,
  })

  useEffect(() => {
    if (!api) return

    api
      .apps()
      .then((response: unknown) => {
        const typedResponse = response as {data: AppModel[]}
        setAppsResponse({
          apps: Object.fromEntries(
            typedResponse.data.map((app) => [app.id, app]),
          ),
          error: undefined,
          loading: false,
        })
      })
      .catch((error) => {
        setAppsResponse({
          apps: undefined,
          error: `Error in loading App data: ${error.message}`,
          loading: false,
        })
      })
  }, [api])

  return appsResponse
}
