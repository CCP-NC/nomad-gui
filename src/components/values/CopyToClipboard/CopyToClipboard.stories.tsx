import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import Value from '../Value/Value'
import CopyToClipboard from './CopyToClipboard'

const meta = {
  title: 'components/values/CopyToClipboard',
  component: CopyToClipboard,
  decorators: [
    (Story) => (
      <Box sx={{maxWidth: 170}}>
        <Value value={'example content'}>
          <Story />
        </Value>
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
