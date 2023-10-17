import type {Meta, StoryObj} from '@storybook/react'

import ProcessStatus from './ProcessStatus'

const meta = {
  title: 'Components/ui/ProcessStatus',
  component: ProcessStatus,
  tags: ['autodocs'],
  argTypes: {
    status: {
      options: ['SUCCESS', 'FAILED', 'PROCESS', 'READY'],
      control: {type: 'radio'},
    },
  },
} satisfies Meta<typeof ProcessStatus>

export default meta
type Story = StoryObj<typeof meta>

export const SUCCESS: Story = {
  args: {
    status: 'SUCCESS',
  },
}

export const PROCESS: Story = {
  args: {
    status: 'PROCESS',
  },
}

export const FAILED: Story = {
  args: {
    status: 'FAILED',
  },
}

export const READY: Story = {
  args: {
    status: 'READY',
  },
}
