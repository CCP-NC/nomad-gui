import * as React from 'react'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import CssBaseline from '@mui/material/CssBaseline'
import useScrollTrigger from '@mui/material/useScrollTrigger'
import Container from '@mui/material/Container'
import {Outlet, useRoute} from '../hooks/useRoute'
import Breadcrumbs from './Breadcrumbs'
import {Box, LinearProgress} from '@mui/material'

function ElevationScroll({children}: {children: React.ReactElement}) {
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 0,
  })

  return React.cloneElement(children, {
    elevation: trigger ? 4 : 0,
  })
}

export default function App() {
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
              NOMAD
            </Typography>
          </Toolbar>
        </AppBar>
      </ElevationScroll>
      <Toolbar />
      <Container>
        <Breadcrumbs />
        <Outlet />
      </Container>
    </React.Fragment>
  )
}
