import {useMediaQuery, useTheme} from '@mui/material'
import Box from '@mui/material/Box'
import CssBaseline from '@mui/material/CssBaseline'
import {HeadContent} from '@tanstack/react-router'
import {useEffect} from 'react'
import {createPortal} from 'react-dom'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

import MainMenu from '../../components/app/MainMenu'
import useAuth from '../../hooks/useAuth'
import DevToolsJsonViewer from '../devTools/DevToolsJsonViewer'
import useDevTools from '../devTools/useDevTools'
import {SkipLink, SkipLinks} from '../navigation/SkipLink'
import KeepAliveOutlet from '../routing/KeepAliveOutlet'
import AppBar from './AppBar'
import {LoadingIndicator} from './LoadingIndicator'
import {removeSplashScreen} from './splashScreen'

function AuthDevTool() {
  const auth = useAuth()
  return <DevToolsJsonViewer value={auth} />
}

export default function App() {
  const devTools = useDevTools()
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('lg'))
  useEffect(() => {
    devTools.registerTool('auth', <AuthDevTool />)
    return () => devTools.unregisterTool('auth')
  }, [devTools])

  // The app shell has mounted (auth resolved, router rendered): dismiss the
  // boot splash screen painted by index.html.
  useEffect(() => {
    removeSplashScreen()
  }, [])

  return (
    <>
      {createPortal(<HeadContent />, document.head)}
      <CssBaseline />
      <LoadingIndicator />
      <SkipLinks>
        <SkipLink targetId='main-content'>Skip to main content</SkipLink>
      </SkipLinks>
      <Box
        sx={{height: '100%', display: 'flex', flexDirection: 'row'}}
        className={`${theme.palette.mode}-mode`}
      >
        {!isSmallScreen && <MainMenu />}
        {/* Content column. The app bar spans only this column, so that the
        main menu keeps the full window height next to it. Neither this column
        nor the outlet wrapper may clip overflow: the app bar's corner
        decoration deliberately overflows it downwards. */}
        <Box
          sx={{
            flexGrow: 1,
            minWidth: 0,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            // Containing block for page-level floating elements (e.g. the
            // recent actions button). The column starts exactly where the main
            // menu ends, so such elements follow the menu's dynamic width -
            // and its absence on small screens - without knowing about it.
            position: 'relative',
          }}
        >
          <AppBar />
          {/* `minHeight: 0` stops a full-height route from growing past the
          column and pushing the app bar off screen; the flexed height stays
          definite, so `height: 100%` inside a page still resolves. */}
          <Box
            id='main-content'
            component='main'
            tabIndex={-1}
            className={`${theme.palette.mode}-mode`}
            sx={{
              flexGrow: 1,
              minHeight: 0,
              '&:focus-visible': {
                outline: '3px solid',
                outlineColor: 'primary.main',
                outlineOffset: '-3px',
              },
            }}
          >
            <KeepAliveOutlet />
          </Box>
        </Box>
      </Box>
    </>
  )
}
