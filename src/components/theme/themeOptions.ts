import {AppBarProps, PaletteMode, PaperProps, ThemeOptions} from '@mui/material'
import {createTheme} from '@mui/material/styles'

declare module '@mui/material/styles' {
  interface PaletteColor {
    lighter?: string
    darker?: string
    background?: string
    backgroundText?: string
  }

  interface SimplePaletteColorOptions {
    lighter?: string
    darker?: string
    background?: string
    backgroundText?: string
  }

  interface TypeBackground {
    paper: string
    default: string
    highlight: string
  }

  interface Palette {
    plot: string[]
  }

  interface PaletteOptions {
    plot: string[]
  }
}

const paperProps = {
  variant: 'outlined',
  elevation: undefined,
}

export const sharedThemeOptions: ThemeOptions = {
  typography: {
    fontFamily: ['"Titillium Web"', 'sans-serif'].join(','),
    h1: {
      fontSize: 32,
      lineHeight: '1.5em',
      fontWeight: 'bold',
    },
    h2: {
      fontSize: 24,
      lineHeight: '1.5em',
      fontWeight: 'bold',
    },
    h3: {
      fontSize: 18,
      lineHeight: '1.5em',
      fontWeight: 'bold',
    },
    h4: {
      fontSize: 16,
      lineHeight: '1.5em',
      fontWeight: 'bold',
    },
    h5: {
      fontSize: 14,
      lineHeight: '1.5em',
      fontWeight: 'bold',
    },
    h6: {
      fontSize: 12,
      lineHeight: '1.5em',
      fontWeight: 'bold',
    },
    button: {
      fontWeight: 700,
    },
    // overline: {
    //   fontSize: 14,
    //   textTransform: 'none',
    //   lineHeight: '1em',
    // },
    caption: undefined,
    body2: undefined,
    subtitle1: undefined,
    monospace: {
      fontFamily: ['"Roboto Mono"', 'monospace'].join(','),
    },
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          whiteSpace: 'nowrap',
          minWidth: 'max-content',
        },
        contained: {
          borderRadius: 8,
        },
        outlined: {
          borderRadius: 8,
        },
      },
    },
    MuiButtonGroup: {
      defaultProps: {
        disableElevation: true,
        disableRipple: true,
      },
      styleOverrides: {
        root: {
          whiteSpace: 'nowrap',
          minWidth: 'max-content',
        },
        contained: {
          borderRadius: 8,
        },
        outlined: {
          borderRadius: 8,
        },
      },
    },
    MuiAppBar: {
      defaultProps: paperProps as Partial<AppBarProps>,
      styleOverrides: {
        root: {
          zIndex: 998,
        },
      },
    },
    MuiPaper: {
      defaultProps: paperProps as Partial<PaperProps>,
      styleOverrides: {
        rounded: {
          borderRadius: 8,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiIconButton: {
      defaultProps: {
        tabIndex: -1,
      },
      styleOverrides: {
        sizeSmall: {
          width: 32,
          height: 32,
          '& .MuiSvgIcon-root': {
            fontSize: '1.25rem',
          },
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
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
          },
        },
      },
    },
    MuiCardHeader: {
      styleOverrides: {
        title: {
          fontSize: 24,
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontSize: 24,
          color: 'primary',
        },
      },
    },
    MuiLink: {
      styleOverrides: {
        root: {
          color: 'primary',
        },
      },
    },
    MuiInput: {
      styleOverrides: {
        root: ({theme}) => ({
          // backgroundColor:
          //   theme.palette.mode === 'light'
          //     ? 'rgba(0,0,0,0.07)'
          //     : 'rgba(255,255,255,0.05)',
          // paddingLeft: 8,
          // paddingRight: 8,
          // marginTop: 4,
          // borderTopLeftRadius: '4px',
          // borderTopRightRadius: '4px',
          '&:before': {
            borderBottomColor: theme.palette.action.focus,
          },
        }),
      },
    },
    MuiGrid2: {
      defaultProps: {
        minWidth: 0,
      },
    },
    NavAbout: {
      styleOverrides: {
        root: ({theme}) => ({
          backgroundColor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.action.focus}`,
        }),
      },
    },
  },
}

export const lightTheme = createTheme({
  cssVariables: true,
  ...sharedThemeOptions,
  palette: {
    mode: 'light' as PaletteMode,
    primary: {
      main: '#2A4CDF',
      dark: '#192E86',
      darker: '#101D4B', // TODO check color
      light: '#7F94EC',
      lighter: '#C7D0F5',
      background: '#7F94EC',
      backgroundText: '#2A4CDF',
    },
    secondary: {
      main: '#008A67',
      light: '#80C583',
      dark: '#00533E',
      background: '#80C583',
    },
    background: {
      paper: '#F7F7F9',
      default: '#FEFEFE',
      highlight: '#EFEFF7',
    },
    text: {
      primary: '#1D1D1D',
      secondary: '#666666',
      disabled: 'rgba(102,102,102,0.75)',
    },
    plot: [
      '#2A4CDF',
      '#2775DC',
      '#008564',
      '#976D2B',
      '#2F7DA7',
      '#2A8080',
      '#947100',
      '#A06464',
      '#7A6FA0',
      '#000000',
    ],
  },
})

export const darkTheme = createTheme({
  cssVariables: true,
  ...sharedThemeOptions,
  palette: {
    mode: 'dark' as PaletteMode,
    primary: {
      main: '#8B8CEC',
      dark: '#6162A5',
      darker: '#3C3C75', // TODO check color
      light: '#A2A3EF',
      lighter: '#B9BAF2',
      contrastText: 'rgba(255,255,255,0.85)',
      background: '#6162A5',
      backgroundText: '#6162A5',
    },
    secondary: {
      main: '#379777',
      light: '#5FAB92',
      dark: '#266953',
      contrastText: 'rgba(255,255,255,0.85)',
      background: '#266953',
    },
    background: {
      paper: '#1C2026',
      default: '#121212',
      highlight: '#25262D',
    },
    text: {
      primary: 'rgba(255,255,255,0.85)',
      secondary: 'rgba(255,255,255,0.7)',
      disabled: 'rgba(255,255,255,0.65)',
    },
    plot: [
      '#BAC3FF',
      '#4A9FFF',
      '#2FA685',
      '#BF8A36',
      '#5CA8D1',
      '#2F8F8F',
      '#FFC700',
      '#C19A9A',
      '#8E84AE',
      '#FFFFFF',
    ],
  },
})
