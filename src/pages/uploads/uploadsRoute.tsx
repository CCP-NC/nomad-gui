import {Suspense, lazy} from 'react'

import SuspenseLoading from '../../components/SuspenseLoading'
import {Route} from '../../hooks/useRoute'
import {UploadsRequest} from '../../models/requestModels'
import {UploadsResponse} from '../../models/responseModels'

const LazyUploadsPage = lazy(() => import('./UploadsPage'))

function UploadsPage() {
  return (
    <Suspense fallback={<SuspenseLoading />}>
      <LazyUploadsPage />
    </Suspense>
  )
}

interface Search {
  page: number
  page_size: number
  order: 'asc' | 'desc'
  order_by: string
  is_published?: boolean
  process_status?: string
}

const uploadsRoute: Route<UploadsRequest, UploadsResponse, Search> = {
  path: 'uploads',
  component: UploadsPage,

  validateSearch: (search) => ({
    page: parseInt(search.page) || 0,
    page_size: parseInt(search.page_size) || 5,
    order: search.order as 'asc' | 'desc',
    order_by: search.order_by,
    is_published:
      search.is_published != undefined
        ? search.is_published === 'true'
        : undefined,
    process_status: search.process_status,
  }),
  request: (params, search) => ({
    m_request: {
      pagination: {
        page: search.page,
        page_size: search.page_size,
        order: search.order,
        order_by: search.order_by,
      },
      query: {
        is_published: search.is_published,
        process_status: search.process_status,
      },
    },
    '*': {
      upload_name: '*',
      upload_id: '*',
      process_status: '*',
      published: '*',
      upload_create_time: '*',
    },
  }),
}

export default uploadsRoute
