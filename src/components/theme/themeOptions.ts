import {PaletteMode, ThemeOptions} from '@mui/material'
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

  interface StatusColor {
    text: string
    background: string
    border: string
  }

  interface Status {
    primary: StatusColor
    secondary: StatusColor
    warning: StatusColor
    default: StatusColor
    info: StatusColor
    success: StatusColor
    error: StatusColor
  }

  interface Theme {
    status: Status
  }

  interface ThemeOptions {
    status?: Status
  }
}

export const sharedThemeOptions: ThemeOptions = {
  typography: {
    fontFamily: ['"Titillium Web"', 'sans-serif'].join(','),
    h1: {
      fontSize: 26,
      lineHeight: '1.3em',
      fontWeight: 'bold',
    },
    h2: {
      fontSize: 20,
      lineHeight: '1.4em',
      fontWeight: 'bold',
    },
    h3: {
      fontSize: 18,
      lineHeight: '1.4em',
      fontWeight: 'bold',
    },
    h4: {
      fontSize: 15,
      lineHeight: '1.4em',
      fontWeight: 'bold',
    },
    h5: {
      fontSize: 14,
      lineHeight: '1.4em',
      fontWeight: 'bold',
    },
    h6: {
      fontSize: 12,
      lineHeight: '1.4em',
      fontWeight: 'bold',
    },
    button: {
      fontWeight: 700,
    },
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
        root: ({theme}) => ({
          whiteSpace: 'nowrap',
          minWidth: 'max-content',
          '&.Mui-focusVisible, &:focus-visible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: '2px',
            zIndex: 1,
          },
        }),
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
      styleOverrides: {
        root: {
          zIndex: 998,
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        variant: 'outlined',
      },
      styleOverrides: {
        rounded: ({theme}) => ({
          borderRadius: 8,
          boxShadow:
            theme.palette.mode === 'light' ? 'var(--mui-shadows-1)' : undefined,
        }),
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
          fontSize: 16,
          fontWeight: 700,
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
          '&:before': {
            borderBottomColor: theme.palette.action.focus,
          },
        }),
      },
    },
    MuiGrid: {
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
      paper: '#FFFFFF',
      default: '#F8F8FA',
      highlight: '#EFEFF7',
    },
    text: {
      primary: '#1D1D1D',
      secondary: '#666666',
      disabled: 'rgba(102,102,102,0.75)',
    },
    error: {main: '#C10007', background: '#FEF2F2'},
    info: {main: '#1447E6', background: '#EFF6FF', backgroundText: '#EFF6FF'},
    success: {main: '#007A55', background: '#ECFDF5'},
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
  status: {
    primary: {
      background: '#2a4cdf14',
      text: '#1447e6',
      border: '#0000001f',
    },
    secondary: {
      background: '#ecfdf5',
      text: '#007a55',
      border: '#0000001f',
    },
    warning: {
      background: '#fffbeb',
      text: '#bb4d0e',
      border: '#0000001f',
    },
    default: {
      background: '#ffffff',
      text: '#0000008a',
      border: '#0000001f',
    },
    info: {
      background: '#e0f2fe',
      text: '#075985',
      border: '#0000001f',
    },
    success: {
      background: '#dcfce7',
      text: '#166534',
      border: '#0000001f',
    },
    error: {
      background: '#fef2f2',
      text: '#991b1b',
      border: '#0000001f',
    },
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
      contrastText: '#121212',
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
    error: {main: '#FFC9C9', background: '#5C1A1F'},
    info: {main: '#CCF0FF', background: '#355F8B', backgroundText: '#263340'},
    success: {main: '#C4FFE0', background: '#37674C'},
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
  status: {
    primary: {
      background: '#355f8b',
      text: '#ccfeff',
      border: '#828588',
    },
    secondary: {
      background: '#37674c',
      text: '#c4ffe0',
      border: '#828588',
    },
    warning: {
      background: '#88522f',
      text: '#ffe5c4',
      border: '#828588',
    },
    default: {
      background: '#454b4e',
      text: '#eeeeee',
      border: '#828588',
    },
    info: {
      background: '#0c4a6e',
      text: '#bae6fd',
      border: '#828588',
    },
    success: {
      background: '#14532d',
      text: '#bbf7d0',
      border: '#828588',
    },
    error: {
      background: '#7f1d1d',
      text: '#fecaca',
      border: '#828588',
    },
  },
})
