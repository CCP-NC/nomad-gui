import {Route} from '../../components/routing/types'
import {validatePaginationSearch} from '../../components/routing/usePagination'
import {UploadsRequest} from '../../models/requestModels'
import {UploadsResponse} from '../../models/responseModels'
import {PageBasedPagination} from '../../utils/types'
import uploadRoute from '../upload/uploadRoute'

type Search = {
  owned: boolean
  shared: boolean
  editable_only: boolean
  processing: boolean
}

const uploadsRoute: Route<
  UploadsRequest,
  UploadsResponse,
  Search & Required<PageBasedPagination>
> = {
  path: 'uploads',
  lazyComponent: async () => import('./UploadsPage'),
  onlyRender: '',
  breadcrumb: 'projects',
  validateSearch: ({rawSearch, ...params}) => ({
    ...validatePaginationSearch({rawSearch, ...params}),
    owned: rawSearch.owned === undefined ? true : rawSearch.owned === 'true',
    shared: rawSearch.shared === undefined ? true : rawSearch.owned === 'true',
    editable_only: rawSearch.editable_only === 'true',
    processing: rawSearch.processing === 'true',
  }),
  request: ({search, isLeaf}) =>
    isLeaf
      ? {
          m_request: {
            pagination: {
              page: search.page,
              page_size: search.page_size,
              order: search.order,
              order_by: search.order_by,
            },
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
      : ({} as UploadsRequest),
  children: [uploadRoute],
}

export default uploadsRoute
