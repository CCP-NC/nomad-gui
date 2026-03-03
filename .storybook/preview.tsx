import {CssBaseline, Theme as MuiTheme, ThemeProvider} from '@mui/material'
import {ThemeProvider as LegacyThemeProvider} from '@mui/styles'
import {withThemeFromJSXProvider} from '@storybook/addon-themes'
import type {Preview} from '@storybook/react-vite'
import React, {ReactNode} from 'react'
import {sb} from 'storybook/test'

import {darkTheme, lightTheme} from '../src/components/theme/themeOptions'

sb.mock(import('@tanstack/react-router'))

function Theme({children, theme}: {children?: ReactNode; theme: MuiTheme}) {
  return (
    <ThemeProvider theme={theme}>
      <LegacyThemeProvider theme={theme}>{children}</LegacyThemeProvider>
    </ThemeProvider>
  )
}

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    options: {
      storySort: {
        method: 'alphabetical',
        order: [
          'Documentation',
          [
            'Getting started',
            'Guidelines',
            'Project structure',
            'E2E testing',
            'Technical design',
            'Visual design',
          ],
        ],
      },
    },
  },

  decorators: [
    withThemeFromJSXProvider({
      themes: {
        light: lightTheme,
        dark: darkTheme,
      },
      defaultTheme: 'light',
      Provider: Theme,
      GlobalStyles: CssBaseline,
    }),
  ],

  tags: ['autodocs'],
}

export default preview
