import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import NumberValue from '../../components/values/NumberValue'
import ValueControl from '../../components/values/ValueControl'
import {Router} from '../../hooks/useRoute'

const meta = {
  title: 'components/values/NumberValue',
  component: NumberValue,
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
        <ValueControl value={3.14159265358e5}>
          <Router route={{path: '/*', component: () => <Story />}} />
        </ValueControl>
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof NumberValue>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  args: {},
}

export const Scientific: StoryObj = {
  args: {
    scientific: true,
  },
}

export const Decimals: StoryObj = {
  args: {
    decimals: 5,
  },
}
