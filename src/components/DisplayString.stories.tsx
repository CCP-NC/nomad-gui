import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import DisplayString from './DisplayString'

const meta = {
  title: 'components/DisplayString',
  component: DisplayString,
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
  args: {
    children: 'pathToFolder/filename.txt',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof DisplayString>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {}

export const Monospace: StoryObj = {
  args: {
    children: 'isdfkhbgf',
    monospace: true,
  },
}

export const Ellipsis: StoryObj = {
  args: {
    ellipsis: 'left',
  },
}

export const Size: StoryObj = {
  args: {
    size: 'small',
  },
}

export const Color: StoryObj = {
  args: {
    children: 'some error',
    color: 'red',
  },
}
export const Tooltip: StoryObj = {
  args: {
    children: 'SiO2 electronic bandstructure',
    tooltip:
      'The energy bands for the SiO2 contains electronic properties of the reciprocal lattice.',
  },
}
