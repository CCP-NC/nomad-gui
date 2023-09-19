// Please discuss with Adrianna before making any changes to this file.
import {ThemeOptions} from '@mui/material/styles'
export const themeOptions: ThemeOptions = {
  palette: {
    mode: 'light',
    primary: {
      main: '#2a4cdf',
      dark: '#192e87',
      light: '#6a82e9',
      contrastText: '#FDFEFF',
    },
    secondary: {
      main: '#008A68',
      light: '#4dad95',
      dark: '#00533e',
      contrastText: '#FDFEFF',
    },
    background: {
      default: '#fdfeff',
      paper: '#FDFEFF',
    },
    text: {
      primary: '#1d1d1d',
      disabled: 'rgba(102,102,102,0.75)',
      secondary: '#666666',
    },
    warning: {
      main: '#ffc107',
      contrastText: '#1d1d1d',
    },
    divider: '#666666',
    success: {
      main: '#43a047',
      contrastText: '#1d1d1d',
    },
    error: {
      main: '#c74747',
      contrastText: '#1d1d1d',
    },
    info: {
      main: '#9ca9af',
    },
  },
  typography: {
    fontFamily: 'Titillium Web',
    button: {
      fontSize: '1rem',
      lineHeight: 1.4,
    },
    overline: {
      lineHeight: 1.4,
    },
    caption: {
      lineHeight: 1.4,
    },
    body2: {
      lineHeight: 1.4,
    },
    h1: {
      fontSize: '5rem',
      lineHeight: 1.2,
    },
    h2: {
      fontSize: '4rem',
    },
    h3: {
      lineHeight: 1.2,
    },
    h4: {
      fontSize: '2.5rem',
      lineHeight: 1.4,
      fontWeight: 500,
    },
    h5: {
      fontSize: '2rem',
      lineHeight: 1.4,
      fontWeight: 500,
    },
    h6: {
      fontSize: '1.5rem',
      lineHeight: 1.4,
    },
    subtitle1: {
      lineHeight: 1.4,
    },
  },
  shape: {
    borderRadius: 4,
  },
  /**
   * Due to a bug in MUI we have to use this function instead of the array like this:
   * spacing: [0, 4, 8, 16, 24, 32, 64, 128, 256, 512, 1024],
   *
   * Source:
   * https://github.com/mui/material-ui/issues/29677
   * https://github.com/mui/material-ui/issues/29677#issuecomment-1378648375
   *
   * Reason:
   * Some components will use non-integer values for spacing and this breaks the spacing array.
   *
   * Solution:
   * Use a function instead of an array and calculate the spacing based on the factor
   *
   * Result:
   * theme.spacing(1)   // 4px
   * theme.spacing(1.5) // 6px
   * theme.spacing(2)   // 8px
   * theme.spacing(2.5) // 12px
   */
  spacing: (factor: number) => {
    const values = [8, 16, 24, 32, 40, 48, 56, 64]
    const index = Math.floor(factor)
    const currentSpace = values[index]
    const nextSpace = values[index + 1] || currentSpace * 2
    const space = currentSpace + (nextSpace - currentSpace) * (factor - index)
    return `${space}px`
  },
}
