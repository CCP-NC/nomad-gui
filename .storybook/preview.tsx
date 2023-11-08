import type {Preview} from '@storybook/react'
import React from 'react'

import Theme from '../src/components/theme/Theme'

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
