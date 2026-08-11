import type {Meta, StoryObj} from '@storybook/react-vite'
import {useState} from 'react'

import ShowMoreButton from './ShowMoreButton'

const meta: Meta<typeof ShowMoreButton> = {
  title: 'components/buttons/ShowMoreButton',
  component: ShowMoreButton,
  parameters: {layout: 'centered'},
  tags: ['autodocs'],
  argTypes: {
    expanded: {
      description: 'Whether the content the button controls is expanded',
      control: {type: 'boolean'},
    },
    label: {
      description: 'Label shown while collapsed',
      control: {type: 'text'},
    },
    expandedLabel: {
      description: 'Label shown while expanded',
      control: {type: 'text'},
    },
  },
}

export default meta
type Story = StoryObj<typeof ShowMoreButton>

export const Collapsed: Story = {
  args: {expanded: false},
}

export const Expanded: Story = {
  args: {expanded: true},
}

export const CustomLabels: Story = {
  args: {expanded: false, label: 'View all', expandedLabel: 'View less'},
}

export const Interactive: Story = {
  render: function Interactive() {
    const [expanded, setExpanded] = useState(false)
    return <ShowMoreButton expanded={expanded} onToggle={setExpanded} />
  },
}
