import {Stack} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react-vite'

import {CardSkeletons} from './CardSkeletons'

const meta: Meta<typeof CardSkeletons> = {
  title: 'components/cards/CardSkeletons',
  component: CardSkeletons,
  tags: ['autodocs'],
  args: {
    count: 3,
    width: 200,
    height: 200,
    variant: 'rounded',
  },
  argTypes: {
    count: {
      description: 'Number of skeleton cards to display',
      control: {type: 'range', min: 1, max: 10, step: 1},
    },
    width: {
      description: 'Width of each skeleton card',
      control: {type: 'range', min: 50, max: 300, step: 10},
    },
    height: {
      description: 'Height of each skeleton card',
      control: {type: 'range', min: 50, max: 300, step: 10},
    },
    variant: {
      description: 'Shape variant of the skeleton cards',
      control: 'select',
      options: ['rectangular', 'rounded'],
    },
  },
}

export default meta
type Story = StoryObj<typeof CardSkeletons>

export const Default: Story = {
  render: (args) => (
    <Stack direction='row' justifyContent='center' gap={2} flexWrap={'wrap'}>
      <CardSkeletons {...args} />
    </Stack>
  ),
}
