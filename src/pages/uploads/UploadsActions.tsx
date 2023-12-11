import {Box, Button} from '@mui/material'

import {SxProps} from '../../utils/types'

export default function UploadsActions({sx}: SxProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'flex-start',
        flexWrap: 'wrap',
        gap: 1,
        ...sx,
      }}
    >
      <Button variant='contained' color='primary'>
        Create New Project
      </Button>
      <Button variant='outlined'>Add Example Project</Button>
    </Box>
  )
}
