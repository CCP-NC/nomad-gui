import {useRouteData} from '../../hooks/useData'
import {EntriesRequest} from '../../models/requestModels'
import {EntriesResponse, EntryResponse} from '../../models/responseModels'
import {useRoute} from '../../hooks/useRoute'
import {useMemo} from 'react'
import {MRT_ColumnDef} from 'material-react-table'
import NomadTable from '../table/NomadTable'
import {useLocation} from 'wouter'

export default function Entries() {
  const {relativePath} = useRoute()
  const [, navigate] = useLocation()
  const data = useRouteData<EntriesRequest, EntriesResponse>()
  const pagination = data.m_response?.pagination
  // adjusting the 1-based page index from API to 0-based index for the table
  const page = pagination?.page
  const pageIndex = page !== undefined ? page - 1 : 0

  const tableData = useMemo<EntryResponse[]>(
    () =>
      Object.entries(data)
        .filter(([key]) => key !== 'm_response')
        .map(([, value]) => value) as EntryResponse[],
    [data],
  )

  const columns = useMemo<MRT_ColumnDef<EntryResponse>[]>(
    () => [
      {
        accessorKey: 'entry_id',
        header: 'ID',
        size: 150,
      },
      {
        accessorKey: 'mainfile_path',
        header: 'Mainfile Path',
        size: 150,
      },
    ],

    [relativePath],
  )

  return (
    <NomadTable
      title='Entries'
      paginationType='page'
      rowProps={{
        onClick: (original) => {
          if (typeof original.entry_id === 'string')
            navigate(relativePath(original.entry_id))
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
