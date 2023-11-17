import {TextField} from '@mui/material'

import EntriesTable from './EntriesTable'

export default function Entries() {
  return (
    <>
      <TextField
        sx={{mb: 2}}
        fullWidth
        size='small'
        label='Search or filter results'
        variant='outlined'
      />
      <EntriesTable />
    </>
  )
}
