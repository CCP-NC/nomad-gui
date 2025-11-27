import {Stack} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react-vite'

import StatCard from './StatCard'

const meta: Meta<typeof StatCard> = {
  title: 'components/cards/StatCard',
  component: StatCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    value: {
      description: 'The statistic value to display',
      control: {type: 'text'},
    },
    label: {
      description: 'Label of what the value represents',
      control: {type: 'text'},
    },
  },
}

export default meta
type Story = StoryObj<typeof StatCard>

export const WithStringValue: Story = {
  args: {
    value: '87 %',
    label: 'Completion',
  },
}

export const WithNumberValue: Story = {
  args: {
    value: 42,
    label: 'Answers',
  },
}

export const UndefinedValue: Story = {
  args: {
    value: undefined,
    label: 'Questions',
  },
}

export const LongValue: Story = {
  args: {
    value: '1234567890',
    label: 'Downloads',
  },
}

export const LongLabel: Story = {
  args: {
    value: '1',
    label: 'Unnecessarily long-winded label',
  },
}

export const StatCardGroup: StoryObj<{containerWidth: number}> = {
  args: {
    containerWidth: 350,
  },
  argTypes: {
    containerWidth: {
      control: {type: 'range', min: 100, max: 800, step: 10},
      description: 'Width of the container',
      table: {
        category: 'Meta',
      },
    },
  },
  parameters: {
    controls: {
      include: ['containerWidth'],
    },
  },
  render: ({containerWidth}) => (
    <Stack
      direction='row'
      justifyContent='flex-start'
      gap={2}
      flexWrap={'wrap'}
      sx={{width: `${containerWidth}px`, p: 1, bgcolor: 'background.highlight'}}
    >
      <StatCard value={365} label='Days' />
      <StatCard value='32 %' label='Growth' />
      <StatCard value={7} label='Longer labels' />
      <StatCard value='99.99 %' label='Uptime' />
    </Stack>
  ),
}
