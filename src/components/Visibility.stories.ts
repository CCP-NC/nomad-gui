import type {Meta, StoryObj} from '@storybook/react'

import Visibility from './Visibility'

const meta = {
  title: 'components/PublishedStatus',
  component: Visibility,
  tags: ['autodocs'],
} satisfies Meta<typeof Visibility>

export default meta
type Story = StoryObj<typeof meta>

export const Published: Story = {
  args: {
    status: 'everyone',
  },
}

export const Unpublished: Story = {
  args: {
    status: 'only you',
  },
}
