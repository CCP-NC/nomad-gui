import {Box, Link as MuiLink} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import Value from './Value'
import DateTime from './formats/DateTime'
import Id from './formats/Id'
import Link from './formats/Link'
import Numeral from './formats/Numeral'
import Text from './formats/Text'
import CopyToClipboard from './utils/CopyToClipboard'

const meta = {
  title: 'components/fields/Value',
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
export const TextExample: Story = {
  args: {
    value: 'value content',
    children: <Text />,
  },
}

export const Children: StoryObj = {
  args: {
    value: 'A very very long text is here',
    fullWidth: true,
  },
  render: (props) => {
    return (
      <Value {...props}>
        <Text ellipsis={'left'} />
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
        <CopyToClipboard />
      </Value>
    )
  },
}

export const _Link: StoryObj = {
  args: {
    value: '31415.9265358979323',
  },
  render: (props) => {
    return (
      <Value {...props}>
        <Link component={MuiLink} href={'https://nomad-lab.eu/'}>
          <Numeral />
        </Link>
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

export const Placeholder: StoryObj = {
  args: {
    value: '',
    placeholder: 'Please enter the input',
  },
  render: (props) => {
    return (
      <Value {...props}>
        <Text />
      </Value>
    )
  },
}
