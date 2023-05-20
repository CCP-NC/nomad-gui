import * as React from 'react'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import CssBaseline from '@mui/material/CssBaseline'
import useScrollTrigger from '@mui/material/useScrollTrigger'
import Container from '@mui/material/Container'

function ElevationScroll({children}: {children: React.ReactElement}) {
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 0,
  })

  return React.cloneElement(children, {
    elevation: trigger ? 4 : 0,
  })
}

export default function App({children}: {children: React.ReactNode}) {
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
          <Toolbar>
            <Typography variant='h6' component='div'>
              NOMAD
            </Typography>
          </Toolbar>
        </AppBar>
      </ElevationScroll>
      <Toolbar />
      <Container>{children}</Container>
    </React.Fragment>
  )
}
