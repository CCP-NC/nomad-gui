import {Stack} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'

import {
  ApiIcon,
  DescriptionIcon,
  DocumentationIcon,
  InfoIcon,
  MailIcon,
} from '../misc/icons'
import InfoCard from './InfoCard'

const meta: Meta<typeof InfoCard> = {
  title: 'components/cards/InfoCard',
  component: InfoCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    title: {
      description: 'Card title displayed in prominent typography',
      control: 'text',
    },
    text: {
      description: 'Descriptive text content of the card',
      control: 'text',
    },
    href: {
      description: 'URL that the card links to when clicked',
      control: 'text',
    },
    onClick: {
      description: 'Function to call when the card is clicked',
      control: {disable: true},
    },
    icon: {
      description: 'Icon displayed at the top of the card',
      control: {disable: true},
    },
    sx: {
      description: 'MUI system props for custom styling',
      control: {disable: true},
    },
  },
}

export default meta
type Story = StoryObj<typeof InfoCard>

export const Default: Story = {
  args: {
    title: 'Documentation',
    text: 'Learn more about our application features and how to use them effectively.',
    href: 'https://example.com/docs',
    icon: DocumentationIcon,
  },
}

export const CodeExample: Story = {
  args: {
    title: 'API Reference',
    text: 'Detailed API documentation for developers building with our platform.',
    href: 'https://example.com/api',
    icon: ApiIcon,
  },
}

export const Contact: Story = {
  args: {
    title: 'Contact Support',
    text: 'Need help? Our support team is ready to assist you with any questions.',
    href: 'mailto:support@example.com',
    icon: MailIcon,
  },
}

export const NoIcon: Story = {
  args: {
    title: 'Simple Card',
    text: 'An example card without an icon, focusing just on the content.',
    href: 'https://example.com',
  },
}

export const LongContent: Story = {
  args: {
    title: 'Handling Long Content',
    text: 'Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.',
    href: 'https://example.com/long',
    icon: InfoIcon,
  },
}

export const InfoCardGroup: StoryObj<{containerWidth: number}> = {
  args: {
    containerWidth: 500,
  },
  argTypes: {
    containerWidth: {
      control: {type: 'range', min: 200, max: 800, step: 10},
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
  render: ({containerWidth}) => {
    return (
      <Stack
        direction='row'
        justifyContent='center'
        gap={2}
        flexWrap={'wrap'}
        sx={{
          width: `${containerWidth}px`,
          p: 1,
          bgcolor: 'background.highlight',
        }}
      >
        <InfoCard
          title='API'
          text='Developer resources'
          href='#api'
          icon={ApiIcon}
        />
        <InfoCard
          title='Support'
          text='Get help when you need it'
          href='#support'
          icon={MailIcon}
        />
        <InfoCard
          title='Getting Started'
          text='Quick start guide'
          href='#start'
          icon={DescriptionIcon}
        />
      </Stack>
    )
  },
}
