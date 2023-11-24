import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import CopyToClipboard from '../CopyToClipboard/CopyToClipboard'
import DateTimeValue from '../DateTimeValue/DateTimeValue'
import IdValue from '../IdValue/IdValue'
import NumberValue from '../NumberValue/NumberValue'
import Value from './Value'

const meta = {
  title: 'components/values/Value',
  component: Value,
  decorators: [
    (Story) => (
      <Box
        sx={{
          width: 190,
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
} satisfies Meta<typeof Value>

export default meta

type Story = StoryObj<typeof meta>
export const Text: Story = {
  args: {
    value: 'value content',
  },
}

export const Action: StoryObj = {
  args: {
    value: 'content',
    fullWidth: true,
  },
  render: (args) => {
    return <Value {...args} action={<CopyToClipboard />} />
  },
}

export const Children: StoryObj = {
  args: {
    value: '2019-09-06T16:06:36+00:00',
    fullWidth: true,
  },
  render: (args) => {
    return (
      <Value {...args}>
        <DateTimeValue variant={'time'} />
        <CopyToClipboard />
      </Value>
    )
  },
}

export const DateTime: StoryObj = {
  args: {
    value: '2019-09-06T16:06:36+00:00',
  },
  render: (args) => {
    return (
      <Value {...args}>
        <DateTimeValue variant={'datetime'} />
      </Value>
    )
  },
}

export const Number: StoryObj = {
  args: {
    value: '31415.9265358979323',
  },
  render: (args) => {
    return (
      <Value {...args}>
        <NumberValue />
      </Value>
    )
  },
}

export const Id: StoryObj = {
  args: {
    value: 'Aii9iGX1Z42VS3SF3',
  },
  render: (args) => {
    return (
      <Value {...args}>
        <IdValue />
      </Value>
    )
  },
}
