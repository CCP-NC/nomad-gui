import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import Value from '../Value'
import Id from './Id'

const meta = {
  title: 'components/fields/formats/Id',
  component: Id,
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
} satisfies Meta<typeof Id>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  args: {},
  render: (props) => (
    <Value value={'Aii9iGX1Z42VS3SF3'}>
      <Id {...props} />
    </Value>
  ),
}

export const Abbreviated: StoryObj = {
  args: {
    abbreviated: 5,
  },
  render: (props) => (
    <Value value={'Aii9iGX1Z42VS3SF3'}>
      <Id {...props} />
    </Value>
  ),
}
