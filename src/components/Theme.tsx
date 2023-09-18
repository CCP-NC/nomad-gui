import {ThemeProvider} from '@emotion/react'
import Brightness4Icon from '@mui/icons-material/Brightness4'
import Brightness7Icon from '@mui/icons-material/Brightness7'
import {
  AppBarProps,
  FormGroup,
  IconButton,
  MenuItem,
  PaletteMode,
  PaperProps,
  Select,
  SelectChangeEvent,
  createTheme,
  useTheme,
} from '@mui/material'
import {lightGreen as green, grey, indigo} from '@mui/material/colors'
import React, {ReactNode, useMemo, useState} from 'react'

const ThemeSettingsContext = React.createContext(
  {} as {
    toggleColorMode: () => void
    elevation: number
    setElevation: (elevation: number) => void
  },
)

export function ColorModeToggle() {
  const theme = useTheme()
  const {toggleColorMode} = React.useContext(ThemeSettingsContext)
  return (
    <IconButton onClick={toggleColorMode} color='inherit'>
      {theme.palette.mode === 'dark' ? (
        <Brightness7Icon />
      ) : (
        <Brightness4Icon />
      )}
    </IconButton>
  )
}

export function ThemeSettings() {
  const {elevation, setElevation} = React.useContext(ThemeSettingsContext)
  const handleElevationChange = (event: SelectChangeEvent) => {
    setElevation(parseInt(event.target.value))
  }
  return (
    <FormGroup>
      <Select
        size='small'
        value={String(elevation)}
        label='Elevation'
        onChange={handleElevationChange}
      >
        <MenuItem value={0}>Flat</MenuItem>
        {Array.from(Array(9).keys()).map((index) => (
          <MenuItem key={index} value={index + 1}>
            {index + 1}
          </MenuItem>
        ))}
      </Select>
    </FormGroup>
  )
}

export default function Theme({children}: {children?: ReactNode}) {
  const [mode, setMode] = useState<PaletteMode>('light')
  const [elevation, setElevation] = useState<number>(0)
  const themeSettings = useMemo(
    () => ({
      toggleColorMode: () => {
        setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'))
      },
      setElevation: (elevation: number) => {
        setElevation(elevation)
      },
      elevation,
    }),
    [setMode, setElevation, elevation],
  )
  const theme = useMemo(() => {
    const paperProps = {
      variant: elevation === 0 ? 'outlined' : 'elevation',
      elevation: elevation === 0 ? undefined : elevation,
    }
    return createTheme({
      typography: {
        fontFamily: ['"Titilium Web"', 'sans-serif'].join(','),
        h1: {
          fontSize: 32,
          fontWeight: 'bold',
        },
        subtitle1: {},
        button: {
          fontWeight: 700,
        },
        // button: {
        //   fontSize: '1rem',
        //   lineHeight: 1.4,
        // },
        // overline: {
        //   lineHeight: 1.4,
        // },
        // caption: {
        //   lineHeight: 1.4,
        // },
        // body2: {
        //   lineHeight: 1.4,
        // },
        // h1: {
        //   fontSize: '5rem',
        //   lineHeight: 1.2,
        // },
        // h2: {
        //   fontSize: '4rem',
        // },
        // h3: {
        //   lineHeight: 1.2,
        // },
        // h4: {
        //   fontSize: '2.5rem',
        //   lineHeight: 1.4,
        //   fontWeight: 500,
        // },
        // h5: {
        //   fontSize: '2rem',
        //   lineHeight: 1.4,
        //   fontWeight: 500,
        // },
        // h6: {
        //   fontSize: '1.5rem',
        //   lineHeight: 1.4,
        // },
        // subtitle1: {
        //   lineHeight: 1.4,
        // },
      },
      palette: {
        primary: {
          main: '#2A4CDF',
          dark: '#192E86',
          light: '#B3D8E6',
          ...(mode === 'dark' && {
            main: indigo[200],
            light: indigo[100],
            dark: indigo[400],
          }),
        },
        secondary: {
          main: '#008A67',
          light: '#80C583',
          dark: '#00533e',
          ...(mode === 'dark' && {
            main: green[200],
            light: green[100],
            dark: green[400],
          }),
        },
        ...(mode === 'dark'
          ? {
              background: {
                default: grey[900],
                paper: grey[900],
              },
            }
          : {
              // background: {
              //   default: '#fdfeff',
              //   paper: '#FDFEFF',
              // },
              // text: {
              //   primary: '#1d1d1d',
              //   disabled: 'rgba(102,102,102,0.75)',
              //   secondary: '#666666',
              // },
              // warning: {
              //   main: '#ffc107',
              //   contrastText: '#1d1d1d',
              // },
              // divider: '#666666',
              // success: {
              //   main: '#43a047',
              //   contrastText: '#1d1d1d',
              // },
              // error: {
              //   main: '#c74747',
              //   contrastText: '#1d1d1d',
              // },
              // info: {
              //   main: '#9ca9af',
              // },
            }),
        mode: mode,
      },
      components: {
        MuiAppBar: {
          defaultProps: paperProps as Partial<AppBarProps>,
        },
        MuiPaper: {
          defaultProps: paperProps as Partial<PaperProps>,
          styleOverrides: {
            rounded: {
              borderRadius: 8,
            },
          },
        },
        MuiToolbar: {
          styleOverrides: {
            root: {
              backgroundColor: 'transparent !important',
            },
          },
        },
      },
    })
  }, [mode, elevation])
  return (
    <ThemeSettingsContext.Provider value={themeSettings}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </ThemeSettingsContext.Provider>
  )
}
