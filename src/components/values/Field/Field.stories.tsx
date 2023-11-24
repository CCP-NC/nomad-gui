import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import CopyToClipboard from '../CopyToClipboard/CopyToClipboard'
import DateTimeValue from '../DateTimeValue/DateTimeValue'
import ListControl from '../ListControl/ListControl'
import MatrixControl, {Tensor} from '../MatrixControl/MatrixControl'
import NumberValue from '../NumberValue/NumberValue'
import Field from './Field'

const meta = {
  title: 'components/values/Field',
  component: Field,
  decorators: [
    (Story) => (
      <Box
        sx={{
          width: 190,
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
  },
}

export const Render: StoryObj = {
  args: {
    value: [
      [1, 2],
      [3, '123232525123.2100041'],
    ],
    render: (value: Tensor) => (
      <MatrixControl data={value}>
        <NumberValue variant='scientific' />
      </MatrixControl>
    ),
  },
}

export const List: StoryObj = {
  args: {
    value: [
      '2019-09-06T16:06:36+00:00',
      '2019-09-06T17:06:36+00:00',
      '2019-09-06T18:06:36+00:00',
      '2019-09-06T19:06:36+00:00',
      '2019-09-06T20:06:36+00:00',
      '2019-09-06T21:06:36+00:00',
    ],
    render: (value: Tensor) => (
      <ListControl data={value as (string | number)[]}>
        <DateTimeValue variant={'time'} />
        <CopyToClipboard />
      </ListControl>
    ),
  },
}
