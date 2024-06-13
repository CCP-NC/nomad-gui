import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import Field from './Field'
import Value from './Value'
import DateTime from './formats/DateTime'
import Numeral from './formats/Numeral'
import Text from './formats/Text'
import List from './layouts/List'
import Matrix from './layouts/Matrix'
import CopyToClipboard from './utils/CopyToClipboard'

const meta = {
  title: 'components/fields/Field',
  component: Field,
  decorators: [
    (Story) => (
      <Box
        sx={{
          width: 220,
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
} satisfies Meta<typeof Field>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  args: {
    label: 'label',
    value: 'value content',
    children: (
      <Value>
        <Text />
      </Value>
    ),
  },
}

export const _Matrix: StoryObj = {
  args: {
    label: 'Hamiltonian',
    value: [
      [1, 2],
      [3, '123232525123.2100041'],
    ],
    children: (
      <Matrix
        renderValue={(props) => (
          <Value {...props}>
            <Numeral variant='scientific' />
          </Value>
        )}
      />
    ),
  },
}

export const _List: StoryObj = {
  args: {
    label: 'Time',
    tooltip: 'The time list',
    value: [
      '2019-09-06T16:06:36+00:00',
      '2019-09-06T17:06:36+00:00',
      '2019-09-06T18:06:36+00:00',
      '2019-09-06T19:06:36+00:00',
      '2019-09-06T20:06:36+00:00',
      '2019-09-06T21:06:36+00:00',
    ],
    fullWidth: true,
    children: (
      <List
        renderValue={(props, index) => (
          <Value {...props}>
            <DateTime
              variant={'time'}
              helperText={index === 1 ? 'Invalid Item' : undefined}
              error={index === 1}
            />
          </Value>
        )}
        helperText={'Invalid List'}
        error={true}
      >
        <CopyToClipboard />
      </List>
    ),
  },
}

export const _NumberList: StoryObj = {
  args: {
    label: 'Numbers',
    value: [4, 5, 'h', '7', 8, 9],
    fullWidth: true,
    children: (
      <List
        renderValue={(props) => (
          <Value {...props}>
            <Numeral />
          </Value>
        )}
      >
        <CopyToClipboard />
      </List>
    ),
  },
}
