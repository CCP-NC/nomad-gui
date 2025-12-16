import type {Meta, StoryObj} from '@storybook/react-vite'

import Visibility from './Visibility'

const meta = {
  title: 'components/misc/Visibility',
  component: Visibility,
  tags: ['autodocs'],
} satisfies Meta<typeof Visibility>

export default meta
type Story = StoryObj<typeof meta>

export const Published: Story = {
  args: {
    project: {
      published: true,
    },
  },
}

export const Shared: Story = {
  args: {
    project: {
      published: false,
      writers: [{}, {}], // me and someone else
    },
  },
}

export const Private: Story = {
  args: {
    project: {
      published: false,
    },
  },
}
