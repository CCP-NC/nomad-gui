import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import NavMenuItem from './NavMenuItem'
import FileIcon from '@mui/icons-material/InsertDriveFileOutlined'
import DirectoryIcon from '@mui/icons-material/FolderOutlined'

const meta = {
  title: 'components/page/NavMenuItem',
  component: NavMenuItem,
  decorators: [
    (Story) => (
      <Box sx={{width: '10vw', border: 'solid 1px black'}}>
        <Story />
      </Box>
    ),
  ],
  tags: ['autodocs'],
} satisfies Meta<typeof NavMenuItem>

export default meta

type Story = StoryObj<typeof meta>
export const Root: Story = {
  args: {
    selected: true,
    expanded: true,
    label: 'Files',
    expandable: true,
    expandIconPosition: 'end',
    children: (
      <>
        <NavMenuItem
          label='child 2'
          alignWithExpandIcons
          expandable
          icon={<DirectoryIcon />}
        >
          HelloWorld
        </NavMenuItem>
        <NavMenuItem
          label='child 1'
          alignWithExpandIcons
          selected
          icon={<FileIcon />}
        />
      </>
    ),
  },
}

export const WithChildren: Story = {
  args: {
    selected: false,
    label: 'Click me',
    children: 'Hello World',
  },
}

export const Selected: Story = {
  args: {
    selected: true,
    label: 'Click me',
  },
}

export const Expanded: Story = {
  args: {
    expanded: true,
    selected: true,
    expandable: true,
    label: 'Click me',
    children: 'Hello World',
  },
}

export const LongLabel: Story = {
  args: {
    label: 'This is a very long click me label',
  },
}
