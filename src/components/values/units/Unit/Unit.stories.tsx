import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import CopyToClipboard from '../../Actions/CopyToClipboard/CopyToClipboard'
import Field from '../../Field/Field'
import Numeral from '../../Formats/Numeral/Numeral'
import List from '../../List/List'
import Matrix from '../../Matrix/Matrix'
import Unit from './Unit'

const meta = {
  title: 'components/values/Actions/Unit',
  component: Unit,
  decorators: [
    (Story) => (
      <Box
        sx={{
          width: 200,
          border: 1,
          borderRadius: '3px',
          padding: '4px',
          margin: '4px',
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
} satisfies Meta<typeof Unit>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  render: (props) => (
    <Field label={'Distance'} unit={'m'} value={5} fullWidth>
      <Numeral variant={'scientific'} />
      <Unit {...props} />
      <CopyToClipboard />
    </Field>
  ),
}

export const _List: StoryObj = {
  args: {},
  render: (props) => (
    <Field
      label={'Distance'}
      unit={'m'}
      value={[1, 2, 3, 4, 5, 6, 7, 8]}
      fullWidth
    >
      <Unit {...props} />
      <CopyToClipboard />
      <List>
        <Numeral variant={'scientific'} />
        <CopyToClipboard />
      </List>
    </Field>
  ),
}

export const _Matrix: StoryObj = {
  render: (props) => (
    <Field
      label={'Length'}
      unit={'m'}
      value={[
        [1, 2, 3, 4, 5, 6],
        [10, 11, 12, 13, 14, 15],
      ]}
      fullWidth
    >
      <Unit {...props} />
      <CopyToClipboard />
      <Matrix maxHeight={600}>
        <Numeral variant={'scientific'} />
      </Matrix>
    </Field>
  ),
}
