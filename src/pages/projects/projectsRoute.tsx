import {Route} from '../../components/routing/types'
import {
  createPaginationRequest,
  validatePaginationSearch,
} from '../../components/routing/usePagination'
import {UploadsRequest as ProjectsRequest} from '../../models/graphRequestModels'
import {UploadsResponse as ProjectsResponse} from '../../models/graphResponseModels'
import {PageBasedPagination} from '../../utils/types'
import projectRoute from '../project/projectRoute'

type Search = {
  owned: boolean
  shared: boolean
  editable_only: boolean
  processing: boolean
}

const projectsRoute: Route<
  ProjectsRequest,
  ProjectsResponse,
  Search & Required<PageBasedPagination>
> = {
  routeId: 'projects',
  path: 'projects',
  requestKey: 'uploads',
  lazyComponent: async () => import('./ProjectsPage'),
  onlyRender: '',
  breadcrumb: <b>projects</b>,
  validateSearch: ({rawSearch, ...params}) => ({
    ...validatePaginationSearch({rawSearch, ...params}),
    owned: rawSearch.owned === undefined ? true : rawSearch.owned === 'true',
    shared: rawSearch.shared === undefined ? true : rawSearch.owned === 'true',
    editable_only: rawSearch.editable_only === 'true',
    processing: rawSearch.processing === 'true',
  }),
  request: ({search, isLeaf}) => {
    // The default sorting is by create time descending.
    const finalSearch = {...search}
    if (finalSearch.order_by === undefined && finalSearch.order === undefined) {
      finalSearch.order_by = 'upload_create_time'
      finalSearch.order = 'desc'
    }
    return isLeaf
      ? {
          m_request: {
            pagination: createPaginationRequest(finalSearch),
            query: {
              ...(search.editable_only && {published: false}),
              ...(search.processing && {process_status: 'FAILED'}),
            },
          },
          '*': {
            upload_name: '*',
            upload_id: '*',
            process_status: '*',
            published: '*',
            upload_create_time: '*',
          },
        }
      : ({} as ProjectsRequest)
  },
  children: [projectRoute],
}

export default projectsRoute
