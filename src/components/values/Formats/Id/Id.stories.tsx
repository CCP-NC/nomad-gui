import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'

import Value from '../../Value/Value'
import Id from './Id'

const meta = {
  title: 'components/values/Formats/Id',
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
        <Value value={'Aii9iGX1Z42VS3SF3'}>
          <Story />
        </Value>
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
}

export const Abbreviated: StoryObj = {
  args: {
    abbreviated: 5,
  },
}
