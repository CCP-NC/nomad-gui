import type {Meta, StoryObj} from '@storybook/react'
import {Router} from '../../hooks/useRoute'
import {Box} from '@mui/material'
import React from 'react'
import ValueControl from '../../components/values/ValueControl'
import IdValue from '../../components/values/IdValue'

const meta = {
  title: 'Components/Values/IdValue',
  component: IdValue,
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
        <ValueControl value={'Aii9iGX1Z42VS3SF3'}>
          <Router route={{path: '/*', component: () => <Story />}} />
        </ValueControl>
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof IdValue>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  args: {},
}
