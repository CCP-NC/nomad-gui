import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import Value from '../Value'
import DateTime from './DateTime'

const meta = {
  title: 'components/fields/formats/DateTime',
  component: DateTime,
  decorators: [
    (Story) => (
      <Box
        sx={{
          maxWidth: 170,
          border: 1,
          borderRadius: '3px',
          padding: '1px',
          margin: '1px',
        }}
      >
        <Story />
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof DateTime>

export default meta

type Story = StoryObj<typeof meta>
export const _DateTime: Story = {
  args: {
    variant: 'datetime',
  },
  render: (props) => (
    <Value value={'2023-09-06T16:06:36+00:00'}>
      <DateTime {...props} />
    </Value>
  ),
}

export const Date: StoryObj = {
  args: {
    variant: 'date',
  },
  render: (props) => (
    <Value value={'2023-09-06T16:06:36+00:00'}>
      <DateTime {...props} />
    </Value>
  ),
}

export const Time: StoryObj = {
  args: {
    variant: 'time',
  },
  render: (props) => (
    <Value value={'2023-09-06T16:06:36+00:00'}>
      <DateTime {...props} />
    </Value>
  ),
}
