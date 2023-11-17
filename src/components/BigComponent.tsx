import {Box} from '@mui/material'

export default function BigComponent() {
  return (
    <Box sx={{overflowX: 'auto', textOverflow: 'ellipsis', maxWidth: 500}}>
      Not that big after all
    </Box>
  )
}
