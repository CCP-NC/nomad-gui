import {Paper} from '@mui/material'
import Page from '../components/Page'
import {Route} from '../hooks/useRoute'
import {UploadResponse, UploadsResponse} from '../models/responseModels'
import {useRouteData} from '../hooks/useData'
import {UploadsRequest} from '../models/requestModels'
import UploadsTable from '../components/uploads/UploadsTable'
import {useMemo} from 'react'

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
    },
  }),
}

function UploadsPage() {
  const data = useRouteData(uploadsRoute)
  const pagination = data.m_response?.pagination

  // adjusting the 1-based page index from API to 0-based index for the table
  const page = pagination?.page
  const pageIndex = page !== undefined ? page - 1 : 0

  const tableData = useMemo<UploadResponse[]>(
    () =>
      // we want to filter out the m_response object and turn the
      // object from {upload_1: UploadResponse, upload_2: UploadResponse, ...}
      // to an array of UploadResponse
      Object.entries(data)
        .filter(([key]) => key !== 'm_response')
        .map(([, value]) => value) as UploadResponse[],
    [data],
  )

  return (
    <Page title='Your uploads'>
      <Paper>
        <UploadsTable
          data={tableData}
          rowCount={pagination?.total ?? 0}
          pageSize={pagination?.page_size ?? 10}
          pageIndex={pageIndex}
          order={pagination?.order}
          orderBy={pagination?.order_by}
        />
      </Paper>
    </Page>
  )
}
