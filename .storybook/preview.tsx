import type {Preview} from '@storybook/react'
import Theme from '../src/components/theme/Theme'
import React from 'react'

const withTheme = (Story, context) => {
  return (
    <Theme>
      <Story {...context} />
    </Theme>
  )
}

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
  decorators: [withTheme],
}

export default preview
