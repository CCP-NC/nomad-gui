import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import {Router} from '../../hooks/useRoute'
import Typography from './TypographyStoryTemplate'

const meta = {
  title: 'components/values/Typography',
  component: Typography,
  decorators: [
    (Story) => <Router route={{path: '/*', component: () => <Story />}} />,
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  args: {
    children: 'NOMAD',
  },
} satisfies Meta<typeof Typography>

export default meta

type Story = StoryObj<typeof meta>
export const Header1: Story = {
  args: {
    variant: 'h1',
  },
}

export const Header2: StoryObj = {
  args: {
    variant: 'h2',
  },
}

export const Header3: StoryObj = {
  args: {
    variant: 'h3',
  },
}

export const Header4: StoryObj = {
  args: {
    variant: 'h4',
  },
}

export const Header5: StoryObj = {
  args: {
    variant: 'h5',
  },
}

export const Header6: StoryObj = {
  args: {
    variant: 'h6',
  },
}

export const Button: StoryObj = {
  args: {
    variant: 'button',
  },
}

export const Monospace: StoryObj = {
  args: {
    variant: 'monospace',
  },
}
