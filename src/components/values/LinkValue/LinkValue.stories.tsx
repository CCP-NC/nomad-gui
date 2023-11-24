import {Box, Link} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import IdValue from '../IdValue/IdValue'
import TextValue from '../TextValue/TextValue'
import Value from '../Value/Value'
import LinkValue from './LinkValue'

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
        <Value value={'nomad-lab.eu'}>
          <Story />
        </Value>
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
