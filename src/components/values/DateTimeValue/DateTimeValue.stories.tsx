import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import Value from '../Value/Value'
import DateTimeValue from './DateTimeValue'

const meta = {
  title: 'components/values/DateTimeValue',
  component: DateTimeValue,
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
        <Value value={'2023-09-06T16:06:36+00:00'}>
          <Story />
        </Value>
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof DateTimeValue>

export default meta

type Story = StoryObj<typeof meta>
export const DateTime: Story = {
  args: {
    variant: 'datetime',
  },
}

export const Date: StoryObj = {
  args: {
    variant: 'date',
  },
}

export const Time: StoryObj = {
  args: {
    variant: 'time',
  },
}
