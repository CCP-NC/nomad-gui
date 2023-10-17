import {useRouteData} from '../../hooks/useData'
import {Outlet, useRoute} from '../../hooks/useRoute'
import {DirectoryRequest} from '../../models/requestModels'
import {
  Access1,
  DirectoryResponse,
  FileResponse,
  IsFile,
  MIs1,
  PaginationResponse,
  Size1,
} from '../../models/responseModels'
import NomadTable from '../table/NomadTable'
import {MRT_ColumnDef} from 'material-react-table'
import {useMemo} from 'react'
import {useLocation} from 'wouter'

interface FileResponseWithName extends FileResponse {
  name: string
}

interface DirectoryResponseWithName {
  name: string
  pagination: PaginationResponse
  is_file: IsFile
  access: Access1
  size: Size1
  m_is?: MIs1
}

export default function Files() {
  const {relativePath, isLeaf} = useRoute()
  const [, navigate] = useLocation()
  const data = useRouteData<DirectoryRequest, DirectoryResponse>()
  const pagination = data.m_response?.pagination
  // adjusting the 1-based page index from API to 0-based index for the table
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

  return (
    <NomadTable
      title='Files'
      paginationType='page'
      rowProps={{
        onClick: (original) => {
          if (typeof original.name === 'string')
            navigate(relativePath(original.name))
        },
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
