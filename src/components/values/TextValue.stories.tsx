import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import TextValue from '../../components/values/TextValue'
import ValueControl from '../../components/values/ValueControl'
import {Router} from '../../hooks/useRoute'

const meta = {
  title: 'components/values/TextValue',
  component: TextValue,
  decorators: [
    (Story) => (
      <Box
        sx={{
          maxWidth: 130,
          border: 1,
          borderRadius: '3px',
          padding: '1px',
          margin: '1px',
        }}
      >
        <ValueControl value={'pathToFolder/filename.txt'} fullWidth>
          <Router route={{path: '/*', component: () => <Story />}} />
        </ValueControl>
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof TextValue>

export default meta

type Story = StoryObj<typeof meta>
export const Text: Story = {
  args: {
    ellipsis: undefined,
  },
  render: (args) => {
    return (
      <ValueControl value={'pathToFolder/filename.txt'} fullWidth>
        <TextValue {...args} />
      </ValueControl>
    )
  },
}
