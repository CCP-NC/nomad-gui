import CodeIcon from '@mui/icons-material/Code'
import {Avatar, Box, Button, IconButton, LinearProgress} from '@mui/material'
import AppBar from '@mui/material/AppBar'
import CssBaseline from '@mui/material/CssBaseline'
import Toolbar from '@mui/material/Toolbar'
import * as React from 'react'

import {SxProps} from '../../utils/types'
import Link from '../routing/Link'
import Outlet from '../routing/Outlet'
import useRoute from '../routing/useRoute'
import {ColorModeToggle, Logo} from '../theme/Theme'

export function LoadingIndicator({sx}: SxProps) {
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
          <Logo />
          <Box sx={{display: 'flex', gap: 1}}>
            <Button component={Link} to='/uploads'>
              Manage
            </Button>
            <Button component={Link} to='/explore'>
              Explore
            </Button>
            <Button component={Link} to='/analyze'>
              Analyze
            </Button>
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
