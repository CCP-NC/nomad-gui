import type {Meta, StoryObj} from '@storybook/react'

import TableFilterMenu from './TableFilterMenu'

const meta = {
  title: 'Components/table/TableFilterMenu',
  component: TableFilterMenu,
  tags: ['autodocs'],
} satisfies Meta<typeof TableFilterMenu>

export default meta

type Story = StoryObj<typeof meta>
const options = [
  {label: 'Option 1', to: '/option1'},
  {label: 'Option 2', to: '/option2'},
]

export const NoRowSelectedExample: Story = {
  args: {
    options: options,
    title: 'Example Filter Menu',
    rowsSelected: false,
  },
}

export const RowSelectedExample: Story = {
  args: {
    options: options,
    title: 'Example Filter Menu',
    rowsSelected: true,
  },
}
