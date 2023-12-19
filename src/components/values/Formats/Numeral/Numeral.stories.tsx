import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'

import Value from '../../Value/Value'
import Numeral from './Numeral'

const meta = {
  title: 'components/values/Formats/Numeral',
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
        <Value value={3.14159265358e5}>
          <Story />
        </Value>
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
}

export const Scientific: StoryObj = {
  args: {
    variant: 'scientific',
  },
}

export const Decimals: StoryObj = {
  args: {
    decimals: 2,
  },
}

export const Separators: StoryObj = {
  args: {
    variant: 'separators',
  },
}
