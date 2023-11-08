import type {Meta, StoryObj} from '@storybook/react'

import {Router} from '../../hooks/useRoute'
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
const labels = {Option1: 'option1', Option2: 'option2'}

export const ExampleFilterMenu: Story = {
  args: {
    title: 'Example Filter Menu',
    labels: labels,
    searchKey: 'option',
  },
}
