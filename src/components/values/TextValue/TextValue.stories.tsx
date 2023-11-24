import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import Value from '../Value/Value'
import TextValue from './TextValue'

const meta = {
  title: 'components/values/TextValue',
  component: TextValue,
  decorators: [
    (Story) => (
      <Box
        sx={{
          maxWidth: 130,
          border: 1,
          borderRadius: '3px',
          padding: '1px',
          margin: '1px',
        }}
      >
        <Value value={'pathToFolder/filename.txt'}>
          <Story />
        </Value>
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof TextValue>

export default meta

type Story = StoryObj<typeof meta>
export const Text: Story = {
  args: {
    ellipsis: undefined,
  },
  render: (args) => {
    return (
      <Value value={'pathToFolder/filename.txt'} fullWidth>
        <TextValue {...args} />
      </Value>
    )
  },
}
