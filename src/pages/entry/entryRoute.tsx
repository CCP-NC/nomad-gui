import path from 'path-browserify'

import {getArchive} from '../../components/archive/useArchive'
import {getIndexedKey} from '../../components/routing/loader'
import {Route} from '../../components/routing/types'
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

export const mDefRquest = {
  m_request: {
    directive: 'plain',
  },
}

export const archiveRequest = {
  m_request: {
    directive: 'plain',
    include_definition: 'both',
    depth: 2,
  },
  m_def: mDefRquest,
} as MSectionRequest

export const archiveRoute: Route<MSectionRequest, MSectionResponse> = {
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

const entryRoute: Route<EntryRequest, EntryResponse> = {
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
  children: [
    {
      path: '',
      breadcrumb: <b>overview</b>,
      lazyComponent: async () => import('./EntryOverview'),
    },
    {
      ...archiveRoute,
      path: 'archive',
      breadcrumb: <b>archive</b>,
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
