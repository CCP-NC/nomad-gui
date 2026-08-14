import {Box, Button, MenuItem} from '@mui/material'
import type {StoryFn} from '@storybook/react'
import type {Meta, StoryObj} from '@storybook/react-vite'

import SearchField from '../misc/SearchField'
import {AddIcon, DownloadIcon, ReplayIcon} from '../misc/icons'
import {PageActions} from './PageActions'

/**
 * Constrains the story to a fixed width. PageActions picks its layout from the
 * width it occupies rather than from the viewport, so the breakpoint stories
 * need a container of their own — the autodocs page renders each story in a
 * narrow column, where resizing the browser would change nothing.
 *
 * The box is resizable, so the breakpoints can be explored by dragging its
 * bottom-right corner.
 */
const containerDecorator =
  (width: number | string) =>
  function WidthDecorator(Story: StoryFn) {
    return (
      <Box
        sx={{
          width,
          resize: 'horizontal',
          overflow: 'auto',
          border: '1px dashed',
          borderColor: 'divider',
          p: 1,
        }}
      >
        <Story />
      </Box>
    )
  }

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

const responsiveArgs: Story['args'] = {
  title: 'All Files',
  // The layout follows the width of the container below, not the viewport:
  // drag the container's bottom-right corner to cross the `md` breakpoint.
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
}

export const ResponsiveLayout: Story = {
  args: responsiveArgs,
  decorators: [containerDecorator('100%')],
}

/** Below the `md` breakpoint: the actions collapse into the overflow menu. */
export const NarrowContainer: Story = {
  args: responsiveArgs,
  decorators: [containerDecorator(500)],
}

/** At or above the `md` breakpoint, even though the viewport is unchanged. */
export const WideContainer: Story = {
  args: responsiveArgs,
  decorators: [containerDecorator(1000)],
}

export const TitleOnly: Story = {
  args: {
    title: 'Title',
  },
}
