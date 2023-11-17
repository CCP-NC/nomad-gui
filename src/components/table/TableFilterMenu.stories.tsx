import type {Meta, StoryObj} from '@storybook/react'

import Router from '../routing/Router'
import TableFilterMenu from './TableFilterMenu'

const meta = {
  title: 'components/table/TableFilterMenu',
  component: TableFilterMenu,
  tags: ['autodocs'],
  decorators: [
    (Story) => <Router route={{path: '/*', component: () => <Story />}} />,
  ],
} satisfies Meta<typeof TableFilterMenu>

export default meta

type Story = StoryObj<typeof meta>
const labels = {option1: 'Option1', option2: 'Option2'}

export const ExampleFilterMenu: Story = {
  args: {
    title: 'Example Filter Menu',
    labels: labels,
    searchKey: 'option',
  },
}
