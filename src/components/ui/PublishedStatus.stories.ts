import type {Meta, StoryObj} from '@storybook/react'

import PublishedStatus from './PublishedStatus'

const meta = {
  title: 'Components/ui/PublishedStatus',
  component: PublishedStatus,
  tags: ['autodocs'],
} satisfies Meta<typeof PublishedStatus>

export default meta
type Story = StoryObj<typeof meta>

export const Published: Story = {
  args: {
    published: true,
  },
}

export const Unpublished: Story = {
  args: {
    published: false,
  },
}

export const Embargo: Story = {
  args: {
    published: true,
    with_embargo: true,
  },
}
