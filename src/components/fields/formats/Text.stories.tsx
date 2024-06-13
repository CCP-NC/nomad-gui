import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'

import Value from '../Value'
import Text from './Text'

const meta = {
  title: 'components/fields/formats/Text',
  component: Text,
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
        <Story />
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Text>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  args: {
    ellipsis: undefined,
  },
  render: (props) => {
    return (
      <Value value={'pathToFolder/filename.txt'} fullWidth>
        <Text {...props} />
      </Value>
    )
  },
}
