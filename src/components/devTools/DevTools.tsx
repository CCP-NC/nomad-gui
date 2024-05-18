import {
  Box,
  Divider,
  Paper,
  Tab,
  Tabs,
  ThemeProvider,
  createTheme,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {Resizable} from 're-resizable'
import {PropsWithChildren, useCallback, useMemo, useRef, useState} from 'react'

import useRender from '../../hooks/useRender'
import {JSONObject} from '../../utils/types'
import {
  DevToolsContextValue,
  DevToolsDataContextValue,
  devToolsContext,
  devToolsDataContext,
  useDevToolsData,
} from './useDevTools'

const devToolsTheme = createTheme({
  typography: {
    fontFamily: 'sans-serif',
    fontSize: 10,
  },
  spacing: 6,
  palette: {
    mode: 'light',
    primary: {
      main: '#E00',
    },
    secondary: {
      main: '#EEE',
    },
  },
})

function DevToolsContainer({children}: PropsWithChildren) {
  const theme = useTheme()
  const tooSmall = useMediaQuery(theme.breakpoints.down('md'))

  if (tooSmall) {
    return ''
  }

  return (
    <ThemeProvider theme={devToolsTheme}>
      <Paper
        elevation={3}
        sx={{
          position: 'fixed',
          bottom: 16,
          left: 81,
          zIndex: 10000,
        }}
      >
        <Resizable
          defaultSize={{
            width: 320,
            height: 500,
          }}
          style={{
            position: 'initial',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {children}
        </Resizable>
      </Paper>
    </ThemeProvider>
  )
}

export type DevToolsProps = PropsWithChildren & {
  enabled?: boolean
}

function DevToolsTabs() {
  const [tabValue, setTabValue] = useState<string | undefined>(undefined)
  const {tabs} = useDevToolsData()

  let currentTabValue: string | undefined
  if (tabValue && tabs.has(tabValue)) {
    currentTabValue = tabValue
  } else {
    currentTabValue = tabs.keys().next()?.value as string | undefined
  }

  if (!currentTabValue) {
    return ''
  }

  return (
    <DevToolsContainer>
      <Tabs
        value={currentTabValue}
        onChange={(_, newValue) => setTabValue(newValue)}
      >
        {Array.from(tabs.keys())
          .toSorted()
          .map((value, index) => (
            <Tab key={index} label={value} value={value} />
          ))}
      </Tabs>
      <Divider />
      <Box sx={{overflow: 'auto', flexGrow: 1}}>
        {tabs.get(currentTabValue)}
      </Box>
    </DevToolsContainer>
  )
}

export default function DevTools({children, enabled}: DevToolsProps) {
  const [open, setOpen] = useState(false)
  const [apiCalls, setApiCalls] = useState<JSONObject[]>([])
  const tabsRef = useRef(new Map<string, React.ReactNode>())
  const render = useRender()
  const handleOpenClose = useCallback(() => {
    setOpen((open) => !open)
  }, [setOpen])
  const devToolsContextValue = useMemo<DevToolsContextValue>(() => {
    return {
      registerTab: (value, content) => {
        tabsRef.current.set(value, content)
        if (open) {
          render()
        }
      },
      handleApiCall: (label, request, response) => {
        setApiCalls((apiCalls) => [
          {
            label,
            request,
            response,
          },
          ...apiCalls.slice(0, 9),
        ])
      },
      unregisterTab: (value) => {
        tabsRef.current.delete(value)
      },
      open,
      handleOpenClose,
    }
  }, [open, handleOpenClose, render])

  const devToolsDataContextValue = useMemo<DevToolsDataContextValue>(() => {
    return {
      tabs: tabsRef.current,
      apiCalls,
    }
  }, [tabsRef, apiCalls])

  if (!enabled) {
    return children
  }

  return (
    <>
      <devToolsDataContext.Provider value={devToolsDataContextValue}>
        {open && (
          <DevToolsContainer>
            <DevToolsTabs />
          </DevToolsContainer>
        )}
      </devToolsDataContext.Provider>
      <devToolsContext.Provider value={devToolsContextValue}>
        {children}
      </devToolsContext.Provider>
    </>
  )
}
