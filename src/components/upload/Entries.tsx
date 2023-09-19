import {Link as MuiLink} from '@mui/material'
import {Link} from 'wouter'
import {useRouteData} from '../../hooks/useData'
import {EntriesRequest} from '../../models/requestModels'
import {EntriesResponse, EntryResponse} from '../../models/responseModels'
import {useRoute} from '../../hooks/useRoute'
import {useMemo} from 'react'
import MaterialReactTable, {MRT_ColumnDef} from 'material-react-table'

export default function Entries() {
  const {relativePath} = useRoute()
  const data = useRouteData<EntriesRequest, EntriesResponse>()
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
        Cell: ({row, renderedCellValue}) => (
          <MuiLink
            component={Link}
            to={relativePath(row.original.entry_id || '')}
          >
            {renderedCellValue || row.original.entry_id}
          </MuiLink>
        ),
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
    <MaterialReactTable
      columns={columns}
      data={tableData}
      positionToolbarAlertBanner='bottom'
      enableColumnFilters={false}
      enableGlobalFilter={false}
      enableColumnActions={false}
      enablePagination={false}
      muiTableBodyProps={{
        sx: {
          //stripe the rows, make odd rows a darker color
          '& tr:nth-of-type(odd)': {
            backgroundColor: '#f5f5f5',
          },
        },
      }}
    />
  )
}
