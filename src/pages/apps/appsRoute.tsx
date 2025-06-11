import {Route, RouteMatch} from '../../components/routing/types'
import {EntryRequest} from '../../models/graphRequestModels'
import {EntryResponse} from '../../models/graphResponseModels'
import {EntrySearch, archiveRoute} from '../entry/entryRoute'
import AppPage from './AppPage'
import AppsPage from './AppsPage'

export const appEntryRoute: Route<EntryRequest, EntryResponse, EntrySearch> = {
  routeId: 'apps/app/entry',
  path: 'apps/:appName/:entryId',
  requestPath: (match, index) => `entries/${match[index].path}`,
  initialEntryId: (route: RouteMatch) => route.params.entryId as string,
  lazyComponent: async () => import('../entry/EntryPage'),
  breadcrumb: ({path}) => path,
  validateSearch: ({rawSearch}) => ({
    preview: rawSearch.preview === 'true',
    layout: rawSearch.layout,
  }),
  children: [
    {
      routeId: 'apps/app/entry/overview',
      path: '',
      breadcrumb: <b>overview</b>,
      lazyComponent: async () => import('../entry/EntryOverview'),
    },
    {
      ...archiveRoute,
      routeId: 'apps/app/entry/archive',
      path: 'archive',
      breadcrumb: <b>archive</b>,
    },
    {
      routeId: 'entry/logs',
      path: 'logs',
      requestPath: (match, index) => `entries/${match[index - 1].path}`,
      request: () => ({
        archive: {
          processing_logs: '*',
        },
      }),
      breadcrumb: <b>logs</b>,
      lazyComponent: async () => import('../entry/EntryLogs'),
    },
  ],
}

export const appRoute: Route = {
  routeId: 'apps/app',
  path: `apps/:appName`,
  component: AppPage,
  cache: true,
}

const appsRoute: Route = {
  routeId: 'apps',
  path: 'apps',
  component: AppsPage,
  cache: true,
}

export default appsRoute
