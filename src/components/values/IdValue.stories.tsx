import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import IdValue from '../../components/values/IdValue'
import ValueControl from '../../components/values/ValueControl'
import {Router} from '../../hooks/useRoute'

const meta = {
  title: 'components/values/IdValue',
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
