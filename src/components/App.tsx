import * as React from 'react'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import CssBaseline from '@mui/material/CssBaseline'
import useScrollTrigger from '@mui/material/useScrollTrigger'
import Container from '@mui/material/Container'
import {Outlet, useRoute} from '../hooks/useRoute'
import {Box, LinearProgress} from '@mui/material'
import {Link} from 'wouter'

function ElevationScroll({children}: {children: React.ReactElement}) {
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 0,
  })

  return React.cloneElement(children, {
    elevation: trigger ? 4 : 0,
  })
}

export default function App({children}: React.PropsWithChildren) {
  const {isLoading} = useRoute()
  console.log('render app', isLoading)
  return (
    <React.Fragment>
      <CssBaseline />
      <ElevationScroll>
        <AppBar
          sx={{
            bgcolor: 'background.paper',
            color: 'primary.main',
          }}
        >
          {isLoading && (
            <Box sx={{width: '100%', position: 'absolute', top: 0}}>
              <LinearProgress />
            </Box>
          )}
          <Toolbar>
            <Typography variant='h6' component='div'>
              <Link to='/'>NOMAD</Link>
            </Typography>
          </Toolbar>
        </AppBar>
      </ElevationScroll>
      <Toolbar />
      <Container>{children || <Outlet />}</Container>
    </React.Fragment>
  )
}
