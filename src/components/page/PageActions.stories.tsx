import {Button, MenuItem} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react-vite'

import SearchField from '../misc/SearchField'
import {AddIcon, DownloadIcon, ReplayIcon} from '../misc/icons'
import {PageActions} from './PageActions'

const meta: Meta<typeof PageActions> = {
  title: 'components/page/PageActions',
  component: PageActions,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    title: 'Title',
    xs: {
      right: (
        <Button variant='contained' startIcon={<AddIcon />}>
          Create New
        </Button>
      ),
    },
  },
}

export const LeftAndRight: Story = {
  args: {
    xs: {
      left: <SearchField placeholder='Search' fullWidth={false} />,
      right: (
        <Button variant='contained' startIcon={<AddIcon />}>
          Create
        </Button>
      ),
    },
  },
}

export const MultipleActions: Story = {
  args: {
    title: 'Projects',
    xs: {
      right: (
        <>
          <Button variant='outlined'>
            <ReplayIcon />
          </Button>
          <Button variant='outlined'>
            <DownloadIcon />
          </Button>
          <Button variant='contained' startIcon={<AddIcon />}>
            Create Project
          </Button>
        </>
      ),
    },
  },
}

export const FullWidthSearch: Story = {
  args: {
    title: 'Files',
    xs: {
      right: (
        <Button variant='contained' startIcon={<AddIcon />}>
          Upload
        </Button>
      ),
      fullWidth: <SearchField placeholder='Search files' />,
    },
  },
}

export const WithOverflowMenu: Story = {
  args: {
    title: 'Files',
    xs: {
      right: (
        <Button variant='contained' startIcon={<AddIcon />}>
          Upload
        </Button>
      ),
      menu: (
        <>
          <MenuItem>Download all</MenuItem>
          <MenuItem>Reload</MenuItem>
          <MenuItem>Delete</MenuItem>
        </>
      ),
    },
  },
}

export const ResponsiveLayout: Story = {
  args: {
    title: 'All Files',
    // Resize the viewport to see the layout change between breakpoints.
    xs: {
      right: (
        <Button variant='contained' startIcon={<AddIcon />}>
          Create
        </Button>
      ),
      menu: (
        <>
          <MenuItem>Upload</MenuItem>
          <MenuItem>Download</MenuItem>
          <MenuItem>Reload</MenuItem>
        </>
      ),
    },
    md: {
      right: (
        <>
          <Button variant='outlined'>
            <ReplayIcon />
          </Button>
          <Button variant='outlined' startIcon={<DownloadIcon />}>
            Download
          </Button>
          <Button variant='outlined'>Upload</Button>
          <Button variant='contained' startIcon={<AddIcon />}>
            Create
          </Button>
        </>
      ),
    },
  },
}

export const TitleOnly: Story = {
  args: {
    title: 'Title',
  },
}
