import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import CopyToClipboard from '../CopyToClipboard/CopyToClipboard'
import DateTimeValue from '../DateTimeValue/DateTimeValue'
import ListControl from './ListControl'

const meta = {
  title: 'Components/Values/ListControl',
  component: ListControl,
  decorators: [
    (Story) => (
      <Box
        sx={{
          maxWidth: 270,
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
    nTop: 5,
    pageSize: 5,
    fullWidth: true,
  },
} satisfies Meta<typeof ListControl>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  args: {
    data: [
      'nomad.metainfo,EntryData',
      'nomad.metainfo,Archive',
      'nomad.metainfo,BasicEln',
      'nomad.datamodel.metainfo,FigureSection',
      'nomad.datamodel.metainfo,ArchiveSection',
      'nomad.datamodel',
      'nomad.metainfo,EntryData',
      'nomad.metainfo,Archive',
      'nomad.metainfo,BasicEln',
      'nomad.datamodel.metainfo,FigureSection',
      'nomad.datamodel.metainfo,ArchiveSection',
      'nomad.datamodel',
    ],
  },
}

export const Children: StoryObj = {
  args: {
    data: [
      '2019-09-06T16:06:36+00:00',
      '2019-09-06T17:06:36+00:00',
      '2019-09-06T18:06:36+00:00',
      '2019-09-06T19:06:36+00:00',
      '2019-09-06T20:06:36+00:00',
      '2019-09-06T21:06:36+00:00',
    ],
  },
  render: (args) => {
    return (
      <ListControl {...args}>
        <DateTimeValue variant={'time'} />
        <CopyToClipboard />
      </ListControl>
    )
  },
}
