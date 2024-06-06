import path from 'path-browserify'

import {Route} from '../../components/routing/types'
import {
  EntryMetadataRequest,
  EntryRequest,
  MSectionRequest,
} from '../../models/requestModels'
import {EntryResponse, MSectionResponse} from '../../models/responseModels'

export const archiveRequest = {
  m_request: {
    depth: 2,
    directive: 'plain',
    include_definition: 'both',
  },
  m_def: {
    m_request: {
      directive: 'plain',
    },
    all_base_sections: {
      m_request: {
        directive: 'resolved',
      },
    },
    all_quantities: {
      m_request: {
        directive: 'resolved',
      },
    },
    all_properties: {
      m_request: {
        directive: 'resolved',
      },
    },
    all_sub_sections: {
      m_request: {
        directive: 'resolved',
      },
    },
  },
} as MSectionRequest

export const archiveRoute: Route<MSectionRequest, MSectionResponse> = {
  path: ':name',
  request: {...archiveRequest},
  lazyComponent: async () => import('./EntrySection'),
}
archiveRoute.children = [archiveRoute]

const entryRoute: Route<EntryRequest, EntryResponse> = {
  path: ':entryId',
  request: {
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
  },
  lazyComponent: async () => import('./EntryPage'),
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
}

export default entryRoute
