import {Box, Link as MuiLink} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'

import Value from '../../Value/Value'
import Id from '../Id/Id'
import Text from '../Text/Text'
import Link from './Link'

const meta = {
  title: 'components/values/Formats/Link',
  component: Link,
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
} satisfies Meta<typeof Link>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  args: {
    component: MuiLink,
    href: 'https://nomad-lab.eu/',
    children: 'nomad',
  },
}

export const _Text: StoryObj = {
  args: {
    component: MuiLink,
    href: 'https://nomad-lab.eu/',
    children: <Text />,
  },
}

export const _Id: StoryObj = {
  args: {
    component: MuiLink,
    href: 'https://nomad-lab.eu/',
    children: <Id />,
  },
}
