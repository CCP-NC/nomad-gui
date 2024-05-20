import {
  Box,
  Divider,
  Paper,
  Tab,
  Tabs,
  ThemeProvider,
  createTheme,
} from '@mui/material'
import {Resizable} from 're-resizable'
import React, {PropsWithChildren, useCallback, useMemo, useState} from 'react'

import {DevToolsContextValue, devToolsContext} from './useDevTools'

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

function DevToolsTabs({tools}: {tools: {[key: string]: React.ReactNode}}) {
  const [tabValue, setTabValue] = useState<string | undefined>(undefined)

  let currentTabValue: string | undefined
  if (tabValue && tools[tabValue]) {
    currentTabValue = tabValue
  } else {
    currentTabValue = Object.keys(tools)[0] as string | undefined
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
        {Object.keys(tools)
          .toSorted()
          .map((value, index) => (
            <Tab key={index} label={value} value={value} />
          ))}
      </Tabs>
      <Divider />
      <Box sx={{overflow: 'auto', flexGrow: 1}}>{tools[currentTabValue]}</Box>
    </DevToolsContainer>
  )
}

export type DevToolsProps = PropsWithChildren & {
  enabled?: boolean
}

export default function DevTools({children, enabled}: DevToolsProps) {
  const [open, setOpen] = useState(false)
  const [tools, setTools] = useState<{[key: string]: React.ReactNode}>({})
  const handleOpenClose = useCallback(() => {
    setOpen((open) => !open)
  }, [setOpen])

  const registerTool = useCallback(
    (toolKey: string, content: React.ReactNode) => {
      setTools((tools) => ({...tools, [toolKey]: content}))
    },
    [setTools],
  )

  const unregisterTool = useCallback(
    (toolKey: string) => {
      setTools((tools) => {
        const newTabs = {...tools}
        delete newTabs[toolKey]
        return newTabs
      })
    },
    [setTools],
  )

  const devToolsContextValue = useMemo<DevToolsContextValue>(() => {
    return {
      registerTool,
      unregisterTool,
      open,
      handleOpenClose,
    }
  }, [open, handleOpenClose, registerTool, unregisterTool])

  if (!enabled) {
    return children
  }

  return (
    <>
      {open && (
        <DevToolsContainer>
          <DevToolsTabs tools={tools} />
        </DevToolsContainer>
      )}
      <devToolsContext.Provider value={devToolsContextValue}>
        {children}
      </devToolsContext.Provider>
    </>
  )
}
