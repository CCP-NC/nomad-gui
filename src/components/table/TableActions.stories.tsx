import {Button, Typography} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'

import SearchField from '../misc/SearchField'
import {AddIcon, DownloadIcon, ReplayIcon} from '../misc/icons'
import {TableActions} from './TableActions'

const meta: Meta<typeof TableActions> = {
  title: 'Components/Table/TableActions',
  component: TableActions,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    title: <Typography variant='h2'>Title</Typography>,
    primaryActions: (
      <Button variant='contained' startIcon={<AddIcon />}>
        Create New
      </Button>
    ),
    search: <SearchField placeholder='Search' />,
    secondaryActions: (
      <Button variant='outlined'>
        <DownloadIcon />
      </Button>
    ),
  },
}

export const WithoutTitle: Story = {
  args: {
    primaryActions: (
      <Button variant='contained' startIcon={<AddIcon />}>
        Create New
      </Button>
    ),
    search: <SearchField placeholder='Search' />,
    secondaryActions: (
      <Button variant='outlined'>
        <DownloadIcon />
      </Button>
    ),
  },
}

export const MultiplePrimaryActions: Story = {
  args: {
    title: <Typography variant='h2'>Projects</Typography>,
    primaryActions: [
      <Button key='create' variant='contained' startIcon={<AddIcon />}>
        Create Project
      </Button>,
      <Button key='import' variant='outlined'>
        Import
      </Button>,
    ],
    search: <SearchField placeholder='Search' />,
    secondaryActions: (
      <Button variant='outlined'>
        <DownloadIcon />
      </Button>
    ),
  },
}

export const MultipleSecondaryActions: Story = {
  args: {
    title: <Typography variant='h2'>Title</Typography>,
    primaryActions: (
      <Button variant='contained' startIcon={<AddIcon />}>
        Add Item
      </Button>
    ),
    search: <SearchField placeholder='Search' />,
    secondaryActions: [
      <Button key='refresh' variant='outlined'>
        <ReplayIcon />
      </Button>,
      <Button key='download' variant='outlined'>
        <DownloadIcon />
      </Button>,
    ],
  },
}

export const TitleAndSecondaryActions: Story = {
  args: {
    title: <Typography variant='h2'>Title</Typography>,
    search: <SearchField placeholder='Search' />,
  },
}

export const ActionsOnly: Story = {
  args: {
    primaryActions: (
      <Button variant='contained' startIcon={<AddIcon />}>
        Create
      </Button>
    ),
    secondaryActions: (
      <Button variant='outlined'>
        <DownloadIcon />
      </Button>
    ),
  },
}

export const WithCustomSx: Story = {
  args: {
    title: <Typography variant='h2'>Custom Styled Actions</Typography>,
    primaryActions: (
      <Button variant='contained' startIcon={<AddIcon />}>
        Create
      </Button>
    ),
    search: <SearchField placeholder='Search' />,
    secondaryActions: (
      <Button variant='outlined'>
        <DownloadIcon />
      </Button>
    ),
    sx: {
      backgroundColor: 'grey.50',
      p: 2,
      borderRadius: 1,
      border: '1px solid',
      borderColor: 'grey.300',
    },
  },
}

export const WithChildren: Story = {
  args: {
    title: <Typography variant='h2'>Title</Typography>,
    primaryActions: (
      <Button variant='contained' startIcon={<AddIcon />}>
        Create
      </Button>
    ),
    search: <SearchField placeholder='Search' />,
    secondaryActions: (
      <Button variant='outlined'>
        <DownloadIcon />
      </Button>
    ),
    children: (
      <Typography color='text.secondary' sx={{mb: 2}}>
        This is additional content that appears above the table actions.
      </Typography>
    ),
  },
}
