import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import {Router} from '../../hooks/useRoute'
import React from 'react'
import ValueControl from '../../components/values/ValueControl'
import CopyToClipboard from '../../components/values/CopyToClipboard'

const meta = {
  title: 'components/values/CopyToClipboard',
  component: CopyToClipboard,
  decorators: [
    (Story) => (
      <Box sx={{maxWidth: 170}}>
        <ValueControl value={'example content'}>
          <Router route={{path: '/*', component: () => <Story />}} />
        </ValueControl>
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CopyToClipboard>

export default meta

type Story = StoryObj<typeof meta>
export const Component: Story = {
  args: {},
}
