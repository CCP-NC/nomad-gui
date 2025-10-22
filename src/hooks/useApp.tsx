import {useQuery} from '@tanstack/react-query'
import {useCallback} from 'react'

import {Filter} from '../legacy/components/search/Filter'
import {defaultFilterData} from '../legacy/components/search/FilterRegistry'
import {App} from '../models/configModels'
import {RequestBody} from './ApiContext'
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

function appResponseSelectFn(data: unknown) {
  return {
    app: (data as AppApiModel).app,
    searchQuantities: {
      ...Object.entries((data as AppApiModel).search_quantities).reduce(
        (acc, [key, def]) => {
          acc[key] = new Filter(undefined, def, undefined)
          return acc
        },
        {} as {[key: string]: Filter},
      ),
      ...defaultFilterData,
    },
  }
}

/**
 * Hook for retrieving data for a specific app. Deals with fetching app data from the API,
 * caching, and mutating the response into a more usable format.
 *
 * @param {string} appPath - The path to the app to retrieve data for.
 */
export const useApp = (appPath: string) => {
  const api = useApi()

  return useQuery({
    queryKey: ['app', appPath],
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    queryFn: () => api?.get(`apps/entry-points/${appPath}`),
    select: appResponseSelectFn,
  })
}

/**
 * Hook for retrieving data for all apps. Deals with fetching apps data from the API,
 * caching, and mutating the response into a more usable format.
 */
export const useApps = () => {
  const api = useApi()

  // NOTE: The select function needs to be memoed to avoid unnecessary re-renders
  const selectFn = useCallback(
    (data: unknown) =>
      Object.fromEntries(
        (data as {data: AppModel[]}).data.map((app) => [app.id, app]),
      ),
    [],
  )

  return useQuery({
    queryKey: ['apps'],
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    queryFn: () => api?.get('apps/entry-points'),
    select: selectFn,
  })
}

/**
 * Hook for retrieving a validated app.
 */
export const useValidatedApp = (app: AppModel) => {
  const api = useApi()

  return useQuery({
    queryKey: [app],
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    queryFn: () => api?.post('apps/validate', app as unknown as RequestBody),
    select: appResponseSelectFn,
  })
}
