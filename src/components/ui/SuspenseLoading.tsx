import {Box, LinearProgress} from '@mui/material'
import {memo} from 'react'

const SuspenseLoading = memo(function SuspenseLoading() {
  return (
    <Box sx={{width: '100%'}}>
      <LinearProgress />
    </Box>
  )
})

export default SuspenseLoading
