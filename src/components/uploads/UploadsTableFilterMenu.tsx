import {Box} from '@mui/material'
import {memo, useMemo} from 'react'
import {UploadResponse} from '../../models/responseModels'
import {MRT_TableInstance} from 'material-react-table'
import TableFilterMenu, {type FilterMenuOption} from '../table/TableFilterMenu'
import useSearch from '../../hooks/useSearch'
import {useURLNavigation} from '../../hooks/useURLNavigation'

interface FilterMenuProps {
  table: MRT_TableInstance<UploadResponse>
}

function UploadsTableFilterMenu({table}: FilterMenuProps) {
  const search = useSearch() as Record<string, string>
  const updateURL = useURLNavigation()

  // TODO: fix url generation
  const processStatusOptions: FilterMenuOption[] = [
    {label: 'SUCCESS', to: '/uploads?process_status=SUCCESS'},
    {label: 'FAILED', to: '/uploads?process_status=FAILED'},
    {label: 'PROCESS', to: '/uploads?process_status=PROCESS'},
    {label: 'READY', to: '/uploads?process_status=READY'},
  ]

  const publishStatusOptions: FilterMenuOption[] = useMemo(
    () => [
      {
        label: 'Published',
        to: updateURL({
          is_published: search.is_published === 'true' ? null : 'true',
        }),
        selected: search.is_published === 'true',
      },
      {
        label: 'Not published',
        to: updateURL({
          is_published: search.is_published === 'false' ? null : 'false',
        }),
        selected: search.is_published === 'false',
      },
    ],
    [search, updateURL],
  )

  const rowsSelected = table.getSelectedRowModel().flatRows.length != 0

  return (
    <Box sx={{display: 'flex'}}>
      <TableFilterMenu
        rowsSelected={rowsSelected}
        title='Process Status'
        options={processStatusOptions}
      />
      <TableFilterMenu
        rowsSelected={rowsSelected}
        title='Publish Status'
        options={publishStatusOptions}
      />
    </Box>
  )
}

export default memo(UploadsTableFilterMenu) as typeof UploadsTableFilterMenu
