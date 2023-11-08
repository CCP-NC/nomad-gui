import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import CopyToClipboard from '../../components/values/CopyToClipboard'
import DateTimeValue from '../../components/values/DateTimeValue'
import IdValue from '../../components/values/IdValue'
import NumberValue from '../../components/values/NumberValue'
import ValueControl from '../../components/values/ValueControl'
import {Router} from '../../hooks/useRoute'

const meta = {
  title: 'components/values/ValueControl',
  component: ValueControl,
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
        <Router route={{path: '/*', component: () => <Story />}} />
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ValueControl>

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
  },
  render: (args) => {
    return <ValueControl {...args} action={<CopyToClipboard />} />
  },
}

export const Children: StoryObj = {
  args: {
    value: '2019-09-06T16:06:36+00:00',
  },
  render: (args) => {
    return (
      <ValueControl {...args}>
        <DateTimeValue variant={'time'} />
        <CopyToClipboard />
      </ValueControl>
    )
  },
}

export const DateTime: StoryObj = {
  args: {
    value: '2019-09-06T16:06:36+00:00',
  },
  render: (args) => {
    return (
      <ValueControl {...args}>
        <DateTimeValue variant={'datetime'} />
      </ValueControl>
    )
  },
}

export const Number: StoryObj = {
  args: {
    value: '31415.9265358979323',
  },
  render: (args) => {
    return (
      <ValueControl {...args}>
        <NumberValue />
      </ValueControl>
    )
  },
}

export const Id: StoryObj = {
  args: {
    value: 'Aii9iGX1Z42VS3SF3',
  },
  render: (args) => {
    return (
      <ValueControl {...args}>
        <IdValue />
      </ValueControl>
    )
  },
}
