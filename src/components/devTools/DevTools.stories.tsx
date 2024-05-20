import {Paper, Typography} from '@mui/material'
import {Meta, StoryObj} from '@storybook/react'

import DevTools from './DevTools'
import DevToolsTab from './DevToolsTab'

const meta = {
  title: 'components/devTools/DevTools',
  component: DevTools,
  tags: ['autodocs'],
} satisfies Meta<typeof DevTools>

export default meta

type Story = StoryObj<typeof meta>
export const Root: Story = {
  args: {
    enabled: true,
    children: (
      <Paper sx={{padding: 1, width: '100%', height: 200}}>
        <Typography>Some other component</Typography>
        <DevToolsTab toolKey='Tab 1' sx={{padding: 1}}>
          Tab 1 content
        </DevToolsTab>
        <DevToolsTab toolKey='Tab 2' sx={{padding: 1}}>
          Tab 2 content
        </DevToolsTab>
      </Paper>
    ),
  },
}
