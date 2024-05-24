import path from 'path-browserify'

import Outlet from '../../components/routing/Outlet'
import {Route} from '../../components/routing/types'
import useRoute from '../../components/routing/useRoute'
import {
  EntryMetadataRequest,
  EntryRequest,
  MSectionRequest,
} from '../../models/requestModels'
import {EntryResponse, MSectionResponse} from '../../models/responseModels'
import {EntrySection} from './EntrySection'

export const archiveRoute: Route<MSectionRequest, MSectionResponse> = {
  path: ':name',
  request: {m_request: {depth: 1}, m_def: {m_def: '*'}, '*': '*'},
  component: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const {isLeaf} = useRoute()
    if (!isLeaf) {
      return <Outlet />
    }
    return <EntrySection />
  },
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
    archive: {
      data: {
        m_def: {
          m_def: '*',
        },
      },
    },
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
