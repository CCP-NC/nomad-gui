import {CssBaseline, Theme as MuiTheme, ThemeProvider} from '@mui/material'
import {ThemeProvider as LegacyThemeProvider} from '@mui/styles'
import {DocsContainer} from '@storybook/addon-docs/blocks'
import type {Preview} from '@storybook/react-vite'
import React, {ReactNode} from 'react'
import {useDarkMode} from 'storybook-dark-mode'
import {sb} from 'storybook/test'
import {themes} from 'storybook/theming'

// Storybook's sb.mock loads this file by convention. Keep an explicit
// dependency edge too, so static maintenance tooling follows the same entry.
import '../__mocks__/@tanstack/react-router'
import {darkTheme, lightTheme} from '../src/components/theme/themeOptions'

sb.mock(import('@tanstack/react-router'))

function Theme({children}: {children?: ReactNode}) {
  const isDark = useDarkMode()
  const theme = isDark ? darkTheme : lightTheme

  return (
    <ThemeProvider theme={theme}>
      <LegacyThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </LegacyThemeProvider>
    </ThemeProvider>
  )
}

function ThemedDocsContainer(
  props: React.ComponentProps<typeof DocsContainer>,
) {
  const isDark = useDarkMode()

  return (
    <DocsContainer {...props} theme={isDark ? themes.dark : themes.light} />
  )
}

const preview: Preview = {
  parameters: {
    darkMode: {
      dark: {...themes.dark},
      light: {...themes.light},
    },
    docs: {
      container: ThemedDocsContainer,
    },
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
    (Story) => (
      <Theme>
        <Story />
      </Theme>
    ),
  ],

  tags: ['autodocs'],
}

export default preview
