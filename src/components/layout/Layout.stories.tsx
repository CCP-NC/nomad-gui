import {Meta, StoryObj} from '@storybook/react-vite'

import {Layout} from './Layout'

const meta = {
  title: 'components/layout/Layout',
  component: Layout,
  tags: ['autodocs'],
} satisfies Meta<typeof Layout>

export default meta
type Story = StoryObj<typeof meta>

export const Text: Story = {
  args: {
    layout: {
      type: 'text',
      content: 'This demonstrates a text item, e.g. for documentation.',
    },
  },
}

export const Divider: Story = {
  args: {
    layout: {
      type: 'divider',
    },
  },
}

export const Container: Story = {
  args: {
    layout: {
      type: 'container',
      title: 'Container',
      children: [
        {
          type: 'text',
          content: 'Container child',
        },
      ],
    },
  },
}

export const NestedContainer: Story = {
  args: {
    layout: {
      type: 'container',
      title: 'Container 1',
      children: [
        {
          type: 'container',
          title: 'Container 2',
          children: [
            {
              type: 'text',
              content: 'Container child',
            },
          ],
        },
      ],
    },
  },
}
