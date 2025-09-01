import {useCallback, useMemo} from 'react'

import useArchive from '../../components/archive/useArchive'
import {parseSectionPath} from '../../components/archive/utils'
import {
  BreadCrumb,
  Route,
  RouteData,
  RouteMatch,
} from '../../components/routing/types'
import useDataForRoute, {
  UseDataForRouteParams,
} from '../../components/routing/useDataForRoute'
import {EntryRequest, MSectionRequest} from '../../models/graphRequestModels'
import {
  EntryResponse,
  GraphResponse,
  MSectionResponse,
} from '../../models/graphResponseModels'

export const mDefRequest = {
  m_request: {
    directive: 'plain',
  },
}

export const archiveRequest = {
  m_request: {
    directive: 'plain',
    include_definition: 'both',
    depth: 2, // With depth 1 we will not get lists loaded
  },
  m_def: mDefRequest,
} as MSectionRequest

export const archiveRoute: Route<MSectionRequest, MSectionResponse> = {
  path: '*',
  routeId: 'archive',
  breadcrumb: (route: RouteData) => {
    const {location, fullMatch} = route
    const prefix = location.split('/archive')[0]
    const fullPath = fullMatch[fullMatch.length - 1].path
    const breadCrumbs: BreadCrumb[] = parseSectionPath(fullPath).map(
      (data) => ({
        link: `${prefix}/${data.path}`,
        component: data.name,
      }),
    )
    return breadCrumbs
  },
  lazyComponent: async () => import('../entry/EntrySection'),
}

/**
 * Provides parameters for the `useDataForRoute` hook that will make the
 * hook also update the archive data.
 */
export function useEntryDataForRouteParams(
  setError?: (error: Error) => void,
): Pick<
  UseDataForRouteParams<EntryRequest, EntryResponse>,
  'onBeforeFetch' | 'onFetch' | 'onError'
> {
  const archive = useArchive()

  const onBeforeFetch = useCallback(
    (request: EntryRequest) => {
      if (!archive.loading) {
        archive.startUpdate(request.archive as MSectionRequest, true)
      }
      return () => {
        archive.abortUpdate()
      }
    },
    [archive],
  )

  const onFetch = useCallback(
    (data: EntryResponse, fullResponse: GraphResponse) => {
      archive.commitUpdate(data?.archive as MSectionResponse, fullResponse)
    },
    [archive],
  )

  const onError = useCallback(
    (error: Error) => {
      archive.abortUpdate()
      setError?.(error)
    },
    [archive, setError],
  )

  return useMemo(
    () => ({onBeforeFetch, onFetch, onError}),
    [onBeforeFetch, onFetch, onError],
  )
}

/**
 * A specific variant of `useEntryDataForRoute` that updates the
 * archive data for the entry.
 */
export function useEntryDataForRoute(
  request: EntryRequest,
  setError?: (error: Error) => void,
) {
  return useDataForRoute<EntryRequest, EntryResponse>({
    request,
    ...useEntryDataForRouteParams(setError),
  })
}

export type EntrySearch = {
  preview?: boolean
}

const entryRoute: Route<EntryRequest, EntryResponse, EntrySearch> = {
  routeId: 'uploads/entry',
  path: ':entryId',
  overrideRequest: true,
  requestPath: (match, index) => `entries/${match[index].path}`,
  initialEntryId: (route: RouteMatch) => route.params.entryId as string,
  lazyComponent: async () => import('./EntryPage'),
  breadcrumb: ({path}) => path,
  validateSearch: ({rawSearch}) => ({
    preview: rawSearch.preview === 'true',
    layout: rawSearch.layout,
  }),
  children: [
    {
      routeId: 'entry/overview',
      path: '',
      breadcrumb: <b>overview</b>,
      lazyComponent: async () => import('./EntryOverview'),
    },
    {
      ...archiveRoute,
      routeId: 'entry/archive',
    },
    {
      routeId: 'entry/logs',
      path: 'logs',
      requestPath: (match, index) => `entries/${match[index - 1].path}`,
      request: () => {
        return {
          archive: {
            processing_logs: '*',
          },
        }
      },
      breadcrumb: <b>logs</b>,
      lazyComponent: async () => import('./EntryLogs'),
    },
  ],
}

export default entryRoute
