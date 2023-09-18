import {useMemo} from 'react'
import {useRouteData} from '../../hooks/useData'
import {UploadsRequest} from '../../models/requestModels'
import {UploadResponse, UploadsResponse} from '../../models/responseModels'
import Page from '../page/Page'
import UploadsTable from './UploadsTable'

export default function UploadsPage() {
  const data = useRouteData<UploadsRequest, UploadsResponse>()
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
      <UploadsTable
        data={tableData}
        rowCount={pagination?.total ?? 0}
        pageSize={pagination?.page_size ?? 10}
        pageIndex={pageIndex}
        order={pagination?.order}
        orderBy={pagination?.order_by}
      />
    </Page>
  )
}
