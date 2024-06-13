import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import Field from '../Field'
import Value from '../Value'
import DateTime from '../formats/DateTime'
import Text from '../formats/Text'
import CopyToClipboard from '../utils/CopyToClipboard'
import List from './List'

const meta = {
  title: 'Components/fields/List',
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
          <Story />
        </Field>
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof List>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  args: {
    renderValue: (props) => (
      <Value {...props}>
        <Text />
      </Value>
    ),
  },
}

export const Children: StoryObj = {
  render: (props) => {
    return (
      <Field
        label={'Time'}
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
        <List
          {...props}
          renderValue={(props) => (
            <Value {...props}>
              <DateTime variant={'time'} />
            </Value>
          )}
        >
          <CopyToClipboard />
        </List>
      </Field>
    )
  },
}
