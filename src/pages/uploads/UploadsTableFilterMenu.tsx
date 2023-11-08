import {Box} from '@mui/material'

import TableFilterMenu from '../../components/table/TableFilterMenu'

export default function UploadsTableFilterMenu() {
  return (
    <Box sx={{display: 'flex', marginLeft: 0}}>
      <TableFilterMenu
        title='Status'
        labels={{
          SUCCESS: 'SUCCESS',
          FAILED: 'FAILED',
          PROCESS: 'PROCESS',
          READY: 'READY',
        }}
        searchKey='process_status'
      />
      <TableFilterMenu
        title='Visibility'
        labels={{
          PUBLISHED: 'true',
          UNPUBLISHED: 'false',
        }}
        searchKey='is_published'
      />
    </Box>
  )
}
