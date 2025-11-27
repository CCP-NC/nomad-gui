import {Button} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react-vite'

import {DocumentationIcon} from '../misc/icons'
import InfoCard from './InfoCard'

const meta: Meta<typeof InfoCard> = {
  title: 'components/cards/InfoCard',
  component: InfoCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof InfoCard>

export const Default: Story = {
  args: {
    title: 'Documentation',
    subheader: 'Test',
    description:
      'Learn more about our application features and how to use them effectively.',
    avatar: <DocumentationIcon />,
    actions: [
      <Button variant='outlined' key='1'>
        Action 1
      </Button>,
      <Button variant='contained' key='2'>
        Action 2
      </Button>,
    ],
  },
}

export const NoActions: Story = {
  args: {
    title: 'Documentation',
    subheader: 'Test',
    description:
      'Learn more about our application features and how to use them effectively.',
    avatar: <DocumentationIcon />,
  },
}

export const LongTitle: Story = {
  args: {
    title:
      'Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.',
    description:
      'Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.',
    avatar: <DocumentationIcon />,
  },
}

export const LongContent: Story = {
  args: {
    title: 'Handling Long Content',
    description:
      'Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.',
    avatar: <DocumentationIcon />,
  },
}
