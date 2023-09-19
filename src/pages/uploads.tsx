import {Route} from '../hooks/useRoute'
import {UploadsResponse} from '../models/responseModels'
import {UploadsRequest} from '../models/requestModels'
import {Suspense, lazy} from 'react'
import SuspenseLoading from '../components/ui/SuspenseLoading'

const LazyUploadsPage = lazy(() => import('../components/uploads/UploadsPage'))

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
}

export const uploadsRoute: Route<UploadsRequest, UploadsResponse, Search> = {
  path: 'uploads',
  component: UploadsPage,

  validateSearch: (search) => ({
    page: parseInt(search.page) || 0,
    page_size: parseInt(search.page_size) || 5,
    order: search.order as 'asc' | 'desc',
    order_by: search.order_by,
  }),
  request: (params, search) => ({
    m_request: {
      pagination: {
        page: search.page,
        page_size: search.page_size,
        order: search.order,
        order_by: search.order_by,
      },
    },
    '*': {
      upload_name: '*',
      upload_id: '*',
      process_status: '*',
      published: '*',
    },
  }),
}
