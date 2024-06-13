import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import Value from '../Value'
import Numeral from './Numeral'

const meta = {
  title: 'components/fields/formats/Numeral',
  component: Numeral,
  decorators: [
    (Story) => (
      <Box
        sx={{
          maxWidth: 150,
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
} satisfies Meta<typeof Numeral>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  args: {},
  render: (props) => (
    <Value value={3.14159265358e5}>
      <Numeral {...props} />
    </Value>
  ),
}

export const Scientific: StoryObj = {
  args: {
    variant: 'scientific',
  },
  render: (props) => (
    <Value value={3.14159265358e5}>
      <Numeral {...props} />
    </Value>
  ),
}

export const Decimals: StoryObj = {
  args: {
    decimals: 2,
  },
  render: (props) => (
    <Value value={3.14159265358e5}>
      <Numeral {...props} />
    </Value>
  ),
}

export const Separators: StoryObj = {
  args: {
    variant: 'separators',
  },
  render: (props) => (
    <Value value={3.14159265358e5}>
      <Numeral {...props} />
    </Value>
  ),
}
