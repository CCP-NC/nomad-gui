import {Button} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react-vite'
import {useCallback} from 'react'

import ControlledDataTable, {
  type ColumnDef,
  type Pagination,
} from './ControlledDataTable'

function argType(
  typeOrOptions: 'boolean' | 'number' | 'object' | string[],
  category?: string,
) {
  const obj = category ? {table: {category}} : {}
  if (typeOrOptions === 'boolean') {
    return {
      ...obj,
      options: [undefined, true, false],
      control: {type: 'inline-radio' as const},
    }
  } else if (typeOrOptions === 'number') {
    return {
      ...obj,
      control: {type: 'number' as const},
    }
  } else if (typeOrOptions === 'object') {
    return {
      ...obj,
      control: {type: 'object' as const},
    }
  }

  return {
    ...obj,
    options: [undefined, ...typeOrOptions],
    control: {type: 'inline-radio' as const},
  }
}

type MockData = {
  id: string
  name: string
  email: string
  role: string
  tags?: string[]
  status: 'active' | 'inactive'
}

const mockData: MockData[] = Array.from({length: 50}, (_, i) => ({
  id: `user-${i + 1}`,
  name: `User ${i + 1}`,
  email: `user${i + 1}@example.com`,
  role: i % 3 === 0 ? 'Admin' : i % 3 === 1 ? 'Editor' : 'Viewer',
  status: i % 5 === 0 ? 'inactive' : 'active',
}))

const defaultColumns: ColumnDef<MockData>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
    size: 100,
    grow: false,
  },
  {
    accessorKey: 'name',
    header: 'Name',
    size: 150,
    grow: true,
  },
  {
    accessorKey: 'email',
    header: 'Email',
    size: 200,
    grow: true,
  },
  {
    accessorKey: 'role',
    header: 'Role',
    size: 120,
    grow: false,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 250,
    grow: false,
    center: true,
  },
]

const meta = {
  title: 'components/table/ControlledDataTable',
  component: ControlledDataTable<MockData>,
  argTypes: {
    data: argType('object', 'Content'),
    columns: argType('object', 'Content'),
    pagination: argType('object', 'Pagination'),
    paginationType: argType(['none', 'page']),
    entityLabel: argType('object'),
    enableColumnOrdering: argType('boolean'),
    enableColumnDragging: argType('boolean'),
    onRowClick: {action: 'rowClicked'},
    onPaginationChange: {action: 'paginationChanged'},
    onSelectedChange: {action: 'selectionChanged'},
  },
  parameters: {
    controls: {
      sort: 'alpha',
    },
  },
} satisfies Meta<typeof ControlledDataTable<MockData>>

export default meta

type Story = StoryObj<typeof meta>

const defaultPagination: Pagination = {
  page_size: 10,
  page: 1,
  total: 50,
}

export const Default: Story = {
  args: {
    columns: defaultColumns,
    data: mockData.slice(0, 10),
    pagination: defaultPagination,
    paginationType: 'page',
    entityLabel: 'users',
    enableColumnOrdering: true,
    enableColumnDragging: true,
  },
}
export const EmptyState: Story = {
  args: {
    columns: defaultColumns,
    data: [],
    pagination: {
      page_size: 10,
      page: 1,
      total: 0,
    },
    paginationType: 'page',
    entityLabel: 'users',
  },
}

export const WithRowActions: Story = {
  render: function Render(args) {
    const rowContextMenuItems = useCallback(
      () => [
        <Button key='edit' size='small'>
          Edit
        </Button>,
        <Button key='delete' size='small' color='error'>
          Delete
        </Button>,
      ],
      [],
    )

    return (
      <ControlledDataTable
        {...args}
        data={mockData}
        pagination={defaultPagination}
        rowContextMenuItems={rowContextMenuItems}
      />
    )
  },
  args: {
    columns: defaultColumns,
    data: mockData,
    pagination: defaultPagination,
    paginationType: 'page',
    entityLabel: 'users',
  },
}

export const NoPagination: Story = {
  args: {
    columns: defaultColumns,
    data: mockData,
    pagination: {...defaultPagination, total: mockData.length},
    paginationType: 'none',
    entityLabel: 'users',
  },
}

const arrayData: MockData[] = [
  {
    id: '1',
    name: 'User with Tags',
    tags: ['a very very very very very very long tag', 'premium', 'verified'],
    email: `user1@example.com`,
    role: 'Admin',
    status: 'active',
  },
  {
    id: '2',
    name: 'Another User',
    tags: ['user', 'basic'],
    email: `user2@example.com`,
    role: 'Viewer',
    status: 'inactive',
  },
]

const arrayColumns: ColumnDef<MockData>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
    size: 80,
  },
  {
    accessorKey: 'name',
    header: 'Name',
    size: 150,
  },
  {
    accessorKey: 'tags',
    header: 'Tags',
    size: 200,
  },
  {
    accessorKey: 'email',
    header: 'Email',
    size: 200,
    grow: true,
  },
  {
    accessorKey: 'role',
    header: 'Role',
    size: 120,
    grow: false,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 100,
    grow: false,
    center: true,
  },
]

export const WithArrayData: Story = {
  render: function Render(args) {
    return (
      <ControlledDataTable<MockData>
        {...args}
        columns={arrayColumns}
        data={arrayData}
        pagination={{
          page_size: 10,
          page: 1,
          total: 2,
        }}
        paginationType='none'
        entityLabel='array users'
      />
    )
  },
  args: {
    columns: arrayColumns,
    data: arrayData,
    pagination: defaultPagination,
    paginationType: 'page',
    entityLabel: 'users',
  },
}

const longArrayData: MockData[] = [
  {
    id: '1',
    name: 'User with Tags',
    tags: [...Array(20)].map((_, i) => `Tag${i + 1}`),
    email: `user1@example.com`,
    role: 'Admin',
    status: 'active',
  },
  {
    id: '2',
    name: 'Another User',
    tags: ['user', 'basic'],
    email: `user2@example.com`,
    role: 'Viewer',
    status: 'inactive',
  },
]

export const WithLongArrayData: Story = {
  render: function Render(args) {
    return (
      <ControlledDataTable<MockData>
        {...args}
        columns={arrayColumns}
        data={longArrayData}
        pagination={{
          page_size: 10,
          page: 1,
          total: 2,
        }}
        paginationType='none'
        entityLabel='array users'
      />
    )
  },
  args: {
    columns: arrayColumns,
    data: arrayData,
    pagination: defaultPagination,
    paginationType: 'page',
    entityLabel: 'users',
  },
}
