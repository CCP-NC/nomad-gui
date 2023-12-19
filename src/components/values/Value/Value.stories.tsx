import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'

import CopyToClipboard from '../Actions/CopyToClipboard/CopyToClipboard'
import DateTime from '../Formats/DateTime/DateTime'
import Id from '../Formats/Id/Id'
import Numeral from '../Formats/Numeral/Numeral'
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
  render: (props) => {
    return <Value {...props} action={<CopyToClipboard />} />
  },
}

export const Children: StoryObj = {
  args: {
    value: '2019-09-06T16:06:36+00:00',
    fullWidth: true,
  },
  render: (props) => {
    return (
      <Value {...props}>
        <DateTime variant={'time'} />
        <CopyToClipboard />
      </Value>
    )
  },
}

export const _DateTime: StoryObj = {
  args: {
    value: '2019-09-06T16:06:36+00:00',
  },
  render: (props) => {
    return (
      <Value {...props}>
        <DateTime variant={'datetime'} />
      </Value>
    )
  },
}

export const Number: StoryObj = {
  args: {
    value: '31415.9265358979323',
  },
  render: (props) => {
    return (
      <Value {...props}>
        <Numeral />
      </Value>
    )
  },
}

export const _Id: StoryObj = {
  args: {
    value: 'Aii9iGX1Z42VS3SF3',
  },
  render: (props) => {
    return (
      <Value {...props}>
        <Id />
      </Value>
    )
  },
}
