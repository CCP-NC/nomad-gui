import {Box, Button, Typography} from '@mui/material'

export default function CreateProjectActions() {
  return (
    <Box
      display='flex'
      justifyContent='flex-start'
      alignItems='center'
      sx={{
        paddingTop: (theme) => theme.spacing(5),
      }}
    >
      <Button
        variant='contained'
        color='primary'
        sx={{fontWeight: 'regular', mr: 2}}
      >
        Create New Project
      </Button>
      <Typography variant='body1' color='text.secondary' sx={{mr: 2}}>
        OR
      </Typography>
      <Button variant='outlined' sx={{fontWeight: 'regular', mr: 2}}>
        Create via shell command
      </Button>
      <Typography variant='body1' color='text.secondary' sx={{mr: 2}}>
        OR
      </Typography>
      <Button variant='outlined' sx={{fontWeight: 'regular', mr: 2}}>
        Add Example Project
      </Button>
    </Box>
  )
}
