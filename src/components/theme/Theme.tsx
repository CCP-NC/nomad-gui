import {ThemeProvider} from '@emotion/react'
import Brightness4Icon from '@mui/icons-material/Brightness4'
import Brightness7Icon from '@mui/icons-material/Brightness7'
import {
  Box,
  IconButton,
  PaletteMode,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  ComponentsOverrides,
  ComponentsVariants,
  Theme as MuiTheme,
} from '@mui/material/styles'
import React, {ReactNode, useMemo, useState} from 'react'

import {NavItemProps} from '../navigation/NavItem'
import Link from '../routing/Link'
import lightLogo from './nomad.png'
import darkLogo from './nomad_dark.png'
import {darkTheme, lightTheme} from './themeOptions'

type Theme = Omit<MuiTheme, 'components'>

declare module '@mui/material/styles' {
  interface TypographyVariants {
    monospace: React.CSSProperties
  }

  interface TypographyVariantsOptions {
    monospace?: React.CSSProperties
  }

  interface ComponentNameToClassKey {
    NavItem: 'root' | 'value' | 'unit'
  }

  interface ComponentsPropsList {
    NavItem: Partial<NavItemProps>
  }

  interface Components {
    NavItem?: {
      defaultProps?: ComponentsPropsList['NavItem']
      styleOverrides?: ComponentsOverrides<Theme>['NavItem']
      variants?: ComponentsVariants['NavItem']
    }
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    monospace: true
    caption: false
    body2: false
    subtitle1: false
  }
}

const themeSettingsContext = React.createContext(
  {} as {
    colorMode: PaletteMode
    toggleColorMode: () => void
  },
)

export function Logo() {
  const {colorMode} = React.useContext(themeSettingsContext)
  return (
    <Box sx={{height: '35px', cursor: 'pointer'}}>
      <Link to='/'>
        {colorMode === 'light' ? (
          <img width={35} alt='nomad homepage' src={lightLogo}></img>
        ) : (
          <img width={35} alt='nomad homepage' src={darkLogo}></img>
        )}
      </Link>
    </Box>
  )
}

export function ColorModeToggle() {
  const theme = useTheme()
  const {toggleColorMode} = React.useContext(themeSettingsContext)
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

export default function Theme({children}: {children?: ReactNode}) {
  const systemSettingsColorMode = useMediaQuery('(prefers-color-scheme: light)')
    ? 'light'
    : 'dark'
  const [mode, setMode] = useState<PaletteMode>(systemSettingsColorMode)
  const themeSettings = useMemo(
    () => ({
      colorMode: mode,
      toggleColorMode: () => {
        setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'))
      },
    }),
    [mode, setMode],
  )
  const theme = useMemo(() => {
    return mode === 'dark' ? darkTheme : lightTheme
  }, [mode])
  return (
    <themeSettingsContext.Provider value={themeSettings}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </themeSettingsContext.Provider>
  )
}
