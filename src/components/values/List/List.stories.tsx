import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import CopyToClipboard from '../Actions/CopyToClipboard/CopyToClipboard'
import Field from '../Field/Field'
import DateTime from '../Formats/DateTime/DateTime'
import List from './List'

const meta = {
  title: 'Components/Values/List',
  component: List,
  decorators: [
    (Story) => (
      <Box
        sx={{
          maxWidth: 200,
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
  args: {
    pageSize: 5,
  },
} satisfies Meta<typeof List>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  render: (props) => (
    <Field
      value={[
        '2019-09-06T16:06:36+00:00',
        '2019-09-06T17:06:36+00:00',
        '2019-09-06T18:06:36+00:00',
        '2019-09-06T19:06:36+00:00',
        '2019-09-06T20:06:36+00:00',
        '2019-09-06T21:06:36+00:00',
      ]}
    >
      <List {...props} />
    </Field>
  ),
}

export const Children: StoryObj = {
  render: (props) => {
    return (
      <Field
        value={[
          '2019-09-06T16:06:36+00:00',
          '2019-09-06T17:06:36+00:00',
          '2019-09-06T18:06:36+00:00',
          '2019-09-06T19:06:36+00:00',
          '2019-09-06T20:06:36+00:00',
          '2019-09-06T21:06:36+00:00',
        ]}
        fullWidth
      >
        <List {...props}>
          <DateTime variant={'time'} />
          <CopyToClipboard />
        </List>
      </Field>
    )
  },
}
