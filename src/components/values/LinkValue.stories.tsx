import {Box, Link} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import {Router} from '../../hooks/useRoute'
import IdValue from './IdValue'
import LinkValue from './LinkValue'
import TextValue from './TextValue'
import ValueControl from './ValueControl'

const meta = {
  title: 'components/values/LinkValue',
  component: LinkValue,
  decorators: [
    (Story) => (
      <Box
        sx={{
          maxWidth: 170,
          border: 1,
          borderRadius: '3px',
          padding: '1px',
          margin: '1px',
        }}
      >
        <ValueControl value={'nomad-lab.eu'} fullWidth>
          <Router route={{path: '/*', component: () => <Story />}} />
        </ValueControl>
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof LinkValue>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  args: {
    component: Link,
    href: 'https://nomad-lab.eu/',
    children: 'nomad',
  },
}

export const _TextValue: StoryObj = {
  args: {
    component: Link,
    href: 'https://nomad-lab.eu/',
    children: <TextValue />,
  },
}

export const _IdValue: StoryObj = {
  args: {
    component: Link,
    href: 'https://nomad-lab.eu/',
    children: <IdValue />,
  },
}
