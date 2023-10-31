import type {Meta, StoryObj} from '@storybook/react'

import {Router} from '../../hooks/useRoute'
import NomadTable from './NomadTable'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'

import {MenuItem} from '@mui/material'

const meta = {
  title: 'Components/table/NomadTable',
  component: NomadTable,
  tags: ['autodocs'],
  decorators: [
    (Story) => <Router route={{path: '/*', component: () => <Story />}} />,
  ],
  argTypes: {
    enableFacetedValues: {
      table: {
        disable: true,
      },
    },
    defaultColumn: {
      table: {
        disable: true,
      },
    },
    enableClickToCopy: {
      table: {
        disable: true,
      },
    },
  },
} satisfies Meta<typeof NomadTable>

export default meta

type Story = StoryObj<typeof meta>

const columns = [
  {
    header: 'Column 1',
    accessorKey: 'column1',
  },
  {
    header: 'Column 2',
    accessorKey: 'column2',
  },
]

const data = [
  {column1: 'row1', column2: 'row1'},
  {column1: 'row2', column2: 'row2'},
  {column1: 'row3', column2: 'row3'},
]

export const BasicTable: Story = {
  args: {
    title: 'BasicTable',
    paginationType: 'page',
    columns: columns,
    data: data,
    rowCount: 3,
    pageSize: 10,
    pageIndex: 0,
  },
}

export const TableWithRowActions: Story = {
  args: {
    title: 'TableWithRowActions',
    paginationType: 'page',
    columns: columns,
    data: data,
    rowCount: 3,
    pageSize: 10,
    pageIndex: 0,
    renderRowActionMenuItems: ({row}) => [
      <MenuItem key='edit' onClick={() => console.info('Edit', row)}>
        <EditIcon sx={{mr: 1}} />
        Edit
      </MenuItem>,
      <MenuItem key='delete' onClick={() => console.info('Delete', row)}>
        <DeleteIcon sx={{mr: 1}} />
        Delete
      </MenuItem>,
    ],
  },
}
