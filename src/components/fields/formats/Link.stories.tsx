import {Box, Link as MuiLink} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import Value from '../Value'
import Id from './Id'
import Link from './Link'
import Numeral from './Numeral'
import Text from './Text'

const meta = {
  title: 'components/fields/formats/Link',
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
        <Story />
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
  },
  render: (props) => (
    <Value value={'nomad'}>
      <Link {...props}>
        <Text />
      </Link>
    </Value>
  ),
}

export const _Id: StoryObj = {
  render: (props) => (
    <Value value={'Aii9iGX1Z42VS3SF3'}>
      <Link {...props} href={'https://nomad-lab.eu/'} component={MuiLink}>
        <Id />
      </Link>
    </Value>
  ),
}

export const _Numeral: StoryObj = {
  render: (props) => (
    <Value value={'105'}>
      <Link {...props} href={'https://nomad-lab.eu/'} component={MuiLink}>
        <Numeral />
      </Link>
    </Value>
  ),
}
