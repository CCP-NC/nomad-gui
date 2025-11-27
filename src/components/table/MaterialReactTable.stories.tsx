import type {Meta, StoryObj} from '@storybook/react-vite'
import {MaterialReactTable, createMRTColumnHelper} from 'material-react-table'

import {getDefaultMRTOptions} from './tableOptions'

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

// https://www.material-react-table.com/docs/api/table-options
// node_modules/material-react-table/dist/index.d.ts
const meta = {
  title: 'components/table/MaterialReactTable',
  component: MaterialReactTable,
  argTypes: {
    data: argType('object', 'Content'),
    columns: argType('object', 'Content'),
    columnFilterDisplayMode: argType(['custom', 'popover', 'subheader']),
    layoutMode: argType(['grid', 'grid-no-grow', 'semantic']),
    paginationDisplayMode: argType(['custom', 'default', 'pages']),
    positionActionsColumn: argType(['first', 'last']),
    positionExpandColumn: argType(['first', 'last']),
    positionPagination: argType(['both', 'bottom', 'none', 'top']),
    rowNumberDisplayMode: argType(['static', 'dynamic']),
    enableHiding: argType('boolean'),
    enableColumnPinning: argType('boolean'),
    enableEditing: argType('boolean'), // boolean | (MRT_Row) => boolean
    enableRowPinning: argType('boolean'),
    enableSorting: argType('boolean'),
    enableGrouping: argType('boolean'),
    enableColumnActions: argType('boolean'),
    enableColumnDragging: argType('boolean'),
    enableColumnOrdering: argType('boolean'),
    enableDensityToggle: argType('boolean'),
    enableRowNumbers: argType('boolean'),
    defaultColumn: argType('object'),
    mrtTheme: argType('object'),
    displayColumnDefOptions: argType('object'),
  },
  parameters: {
    controls: {
      sort: 'alpha',
    },
  },
} satisfies Meta<typeof MaterialReactTable>
export default meta

type Story = StoryObj<typeof meta>

const defaultMRTOptions = getDefaultMRTOptions()
const columnsHelper = createMRTColumnHelper()

const columns = [
  columnsHelper.accessor('column1', {header: 'Column 1'}),
  columnsHelper.accessor('column2', {header: 'Column 2'}),
  columnsHelper.accessor('column3', {header: 'Column 3'}),
  columnsHelper.accessor('column4', {header: 'Column 4'}),
  columnsHelper.accessor('column5', {header: 'Column 5'}),
]

const data = [
  ...Array.from({length: 25}, (_, i) => ({
    column1: `${i + 1} x 1`,
    column2: `${i + 1} x 2`,
    column3: `${i + 1} x 3`,
    column4: `${i + 1} x 4`,
    column5: `${i + 1} x 5`,
  })),
]

export const NoFormatting: Story = {
  args: {
    columns: columns,
    data: data,
  },
}

export const DefaultFormatting: Story = {
  args: {
    ...defaultMRTOptions,
    columns: columns,
    data: data,
  },
}
