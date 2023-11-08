import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import {Router} from '../../hooks/useRoute'
import Ellipsis from './Ellipsis'

const meta = {
  title: 'Components/Values/Ellipsis',
  component: Ellipsis,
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
        <Router route={{path: '/*', component: () => <Story />}} />
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Ellipsis>

export default meta

type Story = StoryObj<typeof meta>
export const Component: Story = {
  args: {
    children: 'pathToFolder/filename.txt',
  },
}
