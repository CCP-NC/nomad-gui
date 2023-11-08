import {useMemo} from 'react'

import Page from '../../components/page/Page'
import {useRouteData} from '../../hooks/useData'
import {UploadsRequest} from '../../models/requestModels'
import {UploadResponse, UploadsResponse} from '../../models/responseModels'
import CreateProjectActions from './CreateProjectActions'
import UploadsTable from './UploadsTable'

export default function UploadsPage() {
  const data = useRouteData<UploadsRequest, UploadsResponse>()
  const pagination = data.m_response?.pagination
  // adjusting the 1-based page index from API to 0-based index for the table
  const page = pagination?.page
  const pageIndex = page !== undefined ? page - 1 : 0

  // TODO: create two separate arrays, one for owned projects and one for projects shared with user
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
    <Page>
      <CreateProjectActions />
      <UploadsTable
        title='Owned projects'
        subtitle="Here are the projects you've created. Effortlessly share, delete, and check their statuses to optimize your workflow."
        data={tableData}
        rowCount={pagination?.total ?? 0}
        pageSize={pagination?.page_size ?? 10}
        pageIndex={pageIndex}
        order={pagination?.order}
        orderBy={pagination?.order_by}
      />
      <UploadsTable
        title='Projects shared with you'
        subtitle='Here you can view the project, which you can edit or review.'
        data={Array.from(tableData).reverse()}
        rowCount={pagination?.total ?? 0}
        pageSize={pagination?.page_size ?? 10}
        pageIndex={pageIndex}
        order={pagination?.order}
        orderBy={pagination?.order_by}
      />
    </Page>
  )
}
