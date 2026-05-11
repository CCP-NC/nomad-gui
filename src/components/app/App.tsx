import {useMediaQuery, useTheme} from '@mui/material'
import Box from '@mui/material/Box'
import CssBaseline from '@mui/material/CssBaseline'
import {HeadContent, Outlet} from '@tanstack/react-router'
import {useEffect} from 'react'
import {createPortal} from 'react-dom'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

import MainMenu from '../../components/app/MainMenu'
import useAuth from '../../hooks/useAuth'
import DevToolsJsonViewer from '../devTools/DevToolsJsonViewer'
import useDevTools from '../devTools/useDevTools'
import {LoadingIndicator} from './LoadingIndicator'

export function AuthDevTool() {
  const auth = useAuth()
  return <DevToolsJsonViewer value={auth} />
}

export default function App() {
  const devTools = useDevTools()
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('md'))

  useEffect(() => {
    devTools.registerTool('auth', <AuthDevTool />)
    return () => devTools.unregisterTool('auth')
  }, [devTools])

  return (
    <>
      {createPortal(<HeadContent />, document.head)}
      <CssBaseline />
      <LoadingIndicator />
      <Box
        component='main'
        sx={{height: '100%', display: 'flex', flexDirection: 'row'}}
        className={`${theme.palette.mode}-mode`}
      >
        {!isSmallScreen && <MainMenu />}
        <Box sx={{flexGrow: 1, minWidth: 0}}>
          <Outlet />
        </Box>
      </Box>
    </>
  )
}
