import {LinearProgress, useMediaQuery, useTheme} from '@mui/material'
import Box from '@mui/material/Box'
import CssBaseline from '@mui/material/CssBaseline'
import {PropsWithChildren, useEffect} from 'react'

import MainMenu from '../../components/app/MainMenu'
import {useIsApiLoading} from '../../hooks/useApi'
import useAuth from '../../hooks/useAuth'
import '../../legacy/tests/env'
import DevToolsJsonViewer from '../devTools/DevToolsJsonViewer'
import useDevTools from '../devTools/useDevTools'
import Outlet from '../routing/Outlet'
import useRoute from '../routing/useRoute'

export function LoadingIndicator() {
  const {isLoading} = useRoute()
  const loading = useIsApiLoading()[0]
  if (!isLoading && !loading) {
    return null
  }
  return (
    <LinearProgress sx={{position: 'absolute', top: 0, left: 0, right: 0}} />
  )
}

export function AuthDevTool() {
  const auth = useAuth()
  return <DevToolsJsonViewer value={auth} />
}

export default function App({children}: PropsWithChildren) {
  const devTools = useDevTools()
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('lg'))

  useEffect(() => {
    devTools.registerTool('auth', <AuthDevTool />)
    return () => devTools.unregisterTool('auth')
  }, [devTools])

  return (
    <>
      <CssBaseline />
      <LoadingIndicator />
      <Box
        component='main'
        sx={{height: '100%', display: 'flex', flexDirection: 'row'}}
      >
        {!isSmallScreen && <MainMenu />}
        <Box sx={{flexGrow: 1, minWidth: 0}}>{children || <Outlet />}</Box>
      </Box>
    </>
  )
}
