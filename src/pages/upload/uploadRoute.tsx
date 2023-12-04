import {Typography} from '@mui/material'

import {Route} from '../../components/routing/types'
import {
  defaultPagination,
  validatePaginationSearch,
} from '../../components/routing/usePagination'
import {
  DirectoryRequest,
  EntriesRequest,
  UploadRequest,
} from '../../models/requestModels'
import {
  DirectoryResponse,
  EntriesResponse,
  UploadResponse,
} from '../../models/responseModels'
import {components} from '../../utils/mdx/components'
import {PageBasedPagination} from '../../utils/types'
import entryRoute from '../entry/entryRoute'
import UploadSettings from './UploadSettings.mdx'

export const pathRoute: Route<
  DirectoryRequest,
  DirectoryResponse,
  Required<PageBasedPagination>
> = {
  path: ':name',
  request: ({search, isLeaf}) => ({
    m_request: {
      pagination: isLeaf
        ? {
            page: search.page,
            page_size: search.page_size,
            order: search.order,
            order_by: search.order_by,
          }
        : defaultPagination,
    },
    '*': '*',
  }),
  onlyRender: '',
  lazyComponent: async () => import('./UploadFiles'),
  validateSearch: validatePaginationSearch,
}
pathRoute.children = [pathRoute]

export const filesRoute: Route<
  DirectoryRequest,
  DirectoryResponse,
  Required<PageBasedPagination>
> = {
  ...pathRoute,
  path: 'files',
}

const entriesRoute: Route<EntriesRequest, EntriesResponse> = {
  path: 'entries',
  request: {
    '*': {
      entry_id: '*',
      mainfile_path: '*',
      // metadata: {
      //   entry_type: '*',
      //   entry_name: '*',
      // },
      entry_create_time: '*',
      complete_time: '*',
      process_status: '*',
    },
  },
  lazyComponent: async () => import('./Entries'),
  onlyRender: '',
  children: [entryRoute],
}

const uploadRoute: Route<UploadRequest, UploadResponse> = {
  path: ':uploadId',
  request: {
    upload_id: '*',
    upload_name: '*',
  },
  lazyComponent: async () => import('./UploadPage'),
  breadcrumb: ({response}) =>
    response?.upload_name || (
      <Typography component='i'>unnamed project</Typography>
    ),
  onlyRender: ['', 'files/*', 'entries', 'settings'],
  children: [
    {
      ...pathRoute,
      path: '',
      breadcrumb: 'overview',
      lazyComponent: async () => import('./UploadOverview'),
      requestKey: 'files',
    },
    filesRoute,
    entriesRoute,
    {
      path: 'settings',
      component: () => <UploadSettings components={components} />,
    },
  ],
}

export default uploadRoute
