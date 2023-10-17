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
  const [elevation, setElevation] = useState<number>(1)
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

    const lightPalette = {
      primary: {
        main: '#2A4CDF',
        dark: '#192E86',
        light: '#B3D8E6',
      },
      secondary: {
        main: '#008A67',
        light: '#80C583',
        dark: '#00533e',
      },
      background: {
        default: '#fdfeff',
        paper: '#FDFEFF',
        // paper: '#FFF',
      },
      text: {
        primary: '#1d1d1d',
        secondary: '#666666',
        disabled: 'rgba(102,102,102,0.75)',
      },
    }

    const darkPalette = {
      primary: {
        main: '#8b8cec',
        contrastText: 'rgba(255,255,255,0.85)',
        dark: '#6162a5',
        light: '#a2a3ef',
      },
      secondary: {
        main: '#379777',
        contrastText: 'rgba(255,255,255,0.85)',
        light: '#5fab92',
        dark: '#266953',
      },
      background: {
        paper: '#181b1f',
        default: '#121212',
      },
      text: {
        primary: 'rgba(255,255,255,0.85)',
        secondary: 'rgba(255,255,255,0.7)',
        disabled: 'rgba(255,255,255,0.65)',
      },
    }

    return createTheme({
      typography: {
        fontFamily: ['"Titillium Web"', 'sans-serif'].join(','),
        h1: {
          fontSize: 32,
          lineHeight: '1.5 em',
          fontWeight: 'bold',
        },
        h2: {
          fontSize: 24,
          lineHeight: '1.5 em',
          fontWeight: 'bold',
        },
        h3: {
          fontSize: 18,
          lineHeight: '1.5 em',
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
        mode,
        ...(mode === 'dark' ? darkPalette : lightPalette),
      },
      components: {
        MuiButton: {
          defaultProps: {
            disableElevation: true,
            disableRipple: true,
          },
        },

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
              backgroundColor: 'transparent',
            },
          },
        },
        MuiTableCell: {
          styleOverrides: {
            head: {
              // Titillium Web does not have the default weight 500
              fontWeight: 700,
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
