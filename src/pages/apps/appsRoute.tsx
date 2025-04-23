import {Route} from '../../components/routing/types'
import {
  EntryMetadataRequest,
  EntryRequest,
} from '../../models/graphRequestModels'
import {EntryResponse} from '../../models/graphResponseModels'
import {EntrySearch, archiveRequest, archiveRoute} from '../entry/entryRoute'
import AppPage from './AppPage'
import AppsPage from './AppsPage'

export const appEntryRoute: Route<EntryRequest, EntryResponse, EntrySearch> = {
  routeId: 'explore/app/entry',
  path: 'explore/:appName/:entryId',
  requestPath: ({path}) => `entries/${path}`,
  request: {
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
      writers: '*',
      writer_groups: '*',
      viewers: '*',
      viewer_groups: '*',
      published: '*',
      with_embargo: '*',
    } as EntryMetadataRequest,
    archive: {...archiveRequest},
  },
  lazyComponent: async () => import('./AppEntryPage'),
  breadcrumb: ({path}) => path,
  validateSearch: ({rawSearch}) => ({
    preview: rawSearch.preview === 'true',
    layout: rawSearch.layout,
  }),
  children: [
    {
      routeId: 'explore/app/entry/overview',
      path: '',
      breadcrumb: <b>overview</b>,
      lazyComponent: async () => import('../entry/EntryOverview'),
    },
    {
      ...archiveRoute,
      routeId: 'explore/app/entry/archive',
      path: 'archive',
      breadcrumb: <b>archive</b>,
    },
  ],
}

export const appRoute: Route = {
  routeId: 'explore/app',
  path: `explore/:appName`,
  component: AppPage,
  cache: true,
}

const appsRoute: Route = {
  routeId: 'explore',
  path: 'explore',
  component: AppsPage,
  cache: true,
}

export default appsRoute
