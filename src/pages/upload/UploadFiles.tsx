import {useRouteData} from '../../hooks/useData'
import {Outlet, useRoute} from '../../hooks/useRoute'
import {DirectoryRequest, FileRequest} from '../../models/requestModels'
import {
  DirectoryResponse,
  FileResponse,
  MIs1,
  PaginationResponse,
  Size1,
} from '../../models/responseModels'
import NomadTable from '../../components/table/NomadTable'
import {MRT_ColumnDef} from 'material-react-table'
import {useMemo} from 'react'
import {useLocation} from 'wouter'
import {Typography} from '@mui/material'

export interface FileResponseWithName extends FileResponse {
  name: string
}

export interface DirectoryResponseWithName {
  name: string
  pagination: PaginationResponse
  size: Size1
  m_is?: MIs1
}

export default function UploadFiles() {
  const {relativePath, isLeaf} = useRoute()
  const [, navigate] = useLocation()
  const data = useRouteData<
    DirectoryRequest | FileRequest,
    DirectoryResponse | FileResponse
  >()

  const pagination = (data as DirectoryResponse).m_response?.pagination
  const page = pagination?.page
  const pageIndex = page !== undefined ? page - 1 : 0

  const tableData = []
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'object' && key !== 'm_response') {
      const updatedValue = {...value, ['name']: key} as
        | FileResponseWithName & DirectoryResponseWithName
      tableData.push(updatedValue)
    }
  }
  const columns = useMemo<
    MRT_ColumnDef<FileResponseWithName & DirectoryResponseWithName>[]
  >(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        size: 150,
      },
      {
        accessorKey: 'size',
        header: 'Size',
        size: 150,
      },
    ],

    [relativePath],
  )

  if (!isLeaf) {
    return <Outlet />
  }

  if (data.m_is === 'File') {
    return <Typography>A file</Typography>
  }

  return (
    <NomadTable
      paginationType='page'
      onRowClick={(data) => {
        if (typeof data.name === 'string') navigate(relativePath(data.name))
      }}
      enableRowSelection={false}
      columns={columns}
      data={tableData}
      rowCount={pagination?.total ?? 0}
      pageSize={pagination?.page_size ?? 10}
      pageIndex={pageIndex}
      order={pagination?.order}
      orderBy={pagination?.order_by}
    />
  )
}
