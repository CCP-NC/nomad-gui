import {CssBaseline, ThemeProvider} from '@mui/material'
import {withThemeFromJSXProvider} from '@storybook/addon-themes'
import type {Preview} from '@storybook/react'

import Theme from '../src/components/theme/Theme'
import {darkTheme, lightTheme} from '../src/components/theme/themeOptions'

const preview: Preview = {
  parameters: {
    actions: {argTypesRegex: '^on[A-Z].*'},
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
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
      Provider: ThemeProvider,
      GlobalStyles: CssBaseline,
    }),
  ],
}

export default preview
