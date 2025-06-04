import path from 'path-browserify'
import {useCallback, useMemo} from 'react'

import useArchive, {getArchive} from '../../components/archive/useArchive'
import {getIndexedKey} from '../../components/routing/loader'
import {Route} from '../../components/routing/types'
import useDataForRoute, {
  UseDataForRouteParams,
} from '../../components/routing/useDataForRoute'
import {
  EntryMetadataRequest,
  EntryRequest,
  MSectionRequest,
} from '../../models/graphRequestModels'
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
    depth: 6,
  },
  m_def: mDefRequest,
} as MSectionRequest

export const archiveRoute: Route<MSectionRequest, MSectionResponse> = {
  routeId: 'entry/archive',
  path: ':name',
  requestKey: ({path}) => getIndexedKey(path)[0],
  request: ({path}) => {
    const index = getIndexedKey(path)[1]
    if (index !== undefined) {
      return {
        ...archiveRequest,
        [index]: {...archiveRequest},
      }
    } else {
      return {...archiveRequest}
    }
  },
  response: (response, {path}) => {
    const index = getIndexedKey(path)[1]
    if (index !== undefined) {
      return response[index] as MSectionResponse
    } else {
      return response
    }
  },
  lazyComponent: async () => import('./EntrySection'),
  renderWithPathAsKey: true,
}
archiveRoute.children = [archiveRoute]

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
  // TODO The function should not be necessary, but some buggy thing is modifying the
  // request. With the function we force to recreate the request object every time.
  request: () => ({
    mainfile_path: '*',
    entry_id: '*',
    upload_id: '*',
    process_status: '*',
    entry_create_time: '*',
    complete_time: '*',
    parser_name: '*',
    metadata: {
      entry_name: '*',
      references: '*',
      authors: '*',
      datasets: '*',
    } as EntryMetadataRequest,
    archive: {...archiveRequest},
  }),
  lazyComponent: async () => import('./EntryPage'),
  renderWithPathAsKey: true,
  breadcrumb: ({response}) => path.basename(response?.mainfile_path as string),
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
      path: 'archive',
      breadcrumb: <b>archive</b>,
    },
    {
      routeId: 'entry/logs',
      path: 'logs',
      breadcrumb: <b>logs</b>,
      lazyComponent: async () => import('./EntryLogs'),
    },
  ],
  onFetch: ({match, request, response, fullResponse}) => {
    if (request?.archive === undefined || response?.archive === undefined) {
      return
    }
    const entryId = match.path
    const archive = getArchive(entryId)
    archive.startUpdate(request.archive, true)
    archive.commitUpdate(response.archive, fullResponse as GraphResponse)
  },
}

export default entryRoute
