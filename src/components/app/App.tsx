import CodeIcon from '@mui/icons-material/Code'
import {Avatar, Box, Button, IconButton, LinearProgress} from '@mui/material'
import AppBar from '@mui/material/AppBar'
import CssBaseline from '@mui/material/CssBaseline'
import Toolbar from '@mui/material/Toolbar'
import * as React from 'react'
import {Link} from 'wouter'
import {Outlet, useRoute} from '../../hooks/useRoute'
import {ColorModeToggle} from '../theme/Theme'
import logo from './nomad.png'
import {SxProps} from '../../utils/types'

function LoadingIndicator({sx}: SxProps) {
  const {isLoading} = useRoute()
  if (!isLoading) {
    return null
  }
  return <LinearProgress sx={sx} />
}

export default function App({children}: React.PropsWithChildren) {
  return (
    <React.Fragment>
      <CssBaseline />
      <AppBar sx={{bgcolor: 'background.paper', color: 'primary.main'}}>
        <LoadingIndicator
          sx={{position: 'absolute', top: -1, left: -1, right: -1}}
        />
        <Toolbar sx={{gap: 2}}>
          <Box sx={{height: '35px', cursor: 'pointer'}}>
            <Link to='/'>
              <img width={35} alt='nomad homepage' src={logo}></img>
            </Link>
          </Box>
          <Box sx={{display: 'flex', gap: 1}}>
            <Button>Manage</Button>
            <Button>Explore</Button>
            <Button>Analyze</Button>
          </Box>
          <Box sx={{flexGrow: 1}} />
          <Box sx={{display: 'flex', gap: 1}}>
            <ColorModeToggle />
            <IconButton color='primary' component={Link} to='/dev'>
              <CodeIcon />
            </IconButton>
          </Box>
          <Avatar
            sx={{
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
            }}
          >
            MS
          </Avatar>
        </Toolbar>
      </AppBar>
      <Toolbar />
      <Box sx={{flexGrow: 1, height: '100%', overflowY: 'auto'}}>
        {children || <Outlet />}
      </Box>
    </React.Fragment>
  )
}
