import {Box, PaletteMode, useMediaQuery} from '@mui/material'
import {
  ComponentsOverrides,
  ComponentsVariants,
  Theme as MuiTheme,
  ThemeProvider,
} from '@mui/material/styles'
import {ThemeProvider as LegacyThemeProvider} from '@mui/styles'
import React, {ReactNode, useMemo} from 'react'

import {getLogoUrl} from '../../assets/utils'
import {SxProps} from '../../utils/types'
import {useLocalStorage} from '../localStorage/useLocalStorage'
import {NavAboutProps} from '../navigation/NavAbout'
import {NavItemProps} from '../navigation/NavItem'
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
    NavItem: 'root'
    NavAbout: 'root'
  }

  interface ComponentsPropsList {
    NavItem: Partial<NavItemProps>
    NavAbout: Partial<NavAboutProps>
  }

  interface Components {
    NavItem?: {
      defaultProps?: ComponentsPropsList['NavItem']
      styleOverrides?: ComponentsOverrides<Theme>['NavItem']
      variants?: ComponentsVariants['NavItem']
    }
    NavAbout?: {
      defaultProps?: ComponentsPropsList['NavAbout']
      styleOverrides?: ComponentsOverrides<Theme>['NavAbout']
      variants?: ComponentsVariants['NavAbout']
    }
  }

  interface TypeBackground {
    highlight: string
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

export function Logo({
  size = 40,
  sx = {},
  respectColorMode = true,
  variant = 'square',
}: {
  size?: number
  respectColorMode?: boolean
  /**
   * The `square` variant shows the logo mark on a light chip and is sized by
   * `size`. The `full` variant shows the complete logo including the wordmark
   * and scales to the width of its container.
   */
  variant?: 'square' | 'full'
} & SxProps) {
  const systemSettingsColorMode = useMediaQuery('(prefers-color-scheme: light)')
    ? 'light'
    : 'dark'
  const [storedMode] = useLocalStorage<string>('appearance.theme')
  const colorMode = (storedMode as PaletteMode) ?? systemSettingsColorMode
  const light = !respectColorMode || colorMode === 'light'

  if (variant === 'full') {
    return (
      <Box
        component='img'
        alt='nomad homepage'
        src={getLogoUrl(
          light ? 'nomad_logo_full_light.svg' : 'nomad_logo_full_dark.svg',
        )}
        sx={{
          height: size,
          display: 'block',
          width: '100%',
          // The asset declares `width/height="100%"` and so has no intrinsic
          // size as an `img`. Whenever the box is wider than the artwork, the
          // default `preserveAspectRatio` would letterbox and center it.
          objectFit: 'contain',
          objectPosition: 'left center',
          cursor: 'pointer',
          ...sx,
        }}
      />
    )
  }

  return (
    <Box
      sx={{
        width: size,
        height: size,
        cursor: 'pointer',
        ...sx,
      }}
    >
      <img
        width={size}
        alt='nomad homepage'
        src={getLogoUrl(
          light ? 'nomad_logo_square_light.svg' : 'nomad_logo_square_dark.svg',
        )}
      ></img>
    </Box>
  )
}

export default function Theme({children}: {children?: ReactNode}) {
  const systemSettingsColorMode = useMediaQuery('(prefers-color-scheme: light)')
    ? 'light'
    : 'dark'
  const [storedMode] = useLocalStorage<string>('appearance.theme')
  const mode = (storedMode as PaletteMode) ?? systemSettingsColorMode

  const theme = useMemo(() => {
    return mode === 'dark' ? darkTheme : lightTheme
  }, [mode])
  return (
    <ThemeProvider theme={theme}>
      <LegacyThemeProvider theme={theme}>{children}</LegacyThemeProvider>
    </ThemeProvider>
  )
}
