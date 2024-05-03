import DevIcon from '@mui/icons-material/Code'
import {
  Fab,
  Paper,
  Popper,
  ThemeProvider,
  createTheme,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {Resizable} from 're-resizable'
import {PropsWithChildren, useCallback, useRef, useState} from 'react'

import useThemeSettings from '../theme/useThemeSettings'

export type DevToolsProps = PropsWithChildren

const themeOptions = {
  typography: {
    fontFamily: 'sans-serif',
    fontSize: 10,
  },
  spacing: 6,
}

const darkTheme = createTheme({
  ...themeOptions,
  palette: {
    mode: 'dark',
    primary: {
      main: '#EEE',
    },
    secondary: {
      main: '#E00',
    },
  },
})

const lightTheme = createTheme({
  ...themeOptions,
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

export default function DevToolsContainer({children}: DevToolsProps) {
  const [open, setOpen] = useState(false)
  const fabRef = useRef<HTMLButtonElement>(null)
  const {colorMode} = useThemeSettings()

  const handleOpenClose = useCallback(() => {
    setOpen((open) => !open)
  }, [setOpen])

  const theme = useTheme()
  const tooSmall = useMediaQuery(theme.breakpoints.down('md'))

  if (tooSmall) {
    return ''
  }

  return (
    <>
      <Fab
        ref={fabRef}
        size='small'
        sx={{
          position: 'fixed',
          bottom: 16,
          left: 16,
        }}
        onClick={handleOpenClose}
      >
        <DevIcon />
      </Fab>
      <ThemeProvider theme={colorMode === 'dark' ? lightTheme : darkTheme}>
        <Popper open={open} anchorEl={fabRef.current} placement='top-start'>
          <Paper>
            <Resizable
              defaultSize={{
                width: 320,
                height: 500,
              }}
              style={{overflow: 'auto'}}
            >
              {children}
            </Resizable>
          </Paper>
        </Popper>
      </ThemeProvider>
    </>
  )
}
