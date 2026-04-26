import {render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import {ActionSchema} from '../../hooks/useActions'
import {UserStorageProvider} from '../userStorage/UserStorageProvider'
import ActionsTable from './ActionsTable'

vi.mock('./ActionForm', () => ({
  default: () => <div>ActionForm</div>,
}))

describe('ActionsTable', () => {
  const schemas: ActionSchema[] = [
    {
      action_id: 'action1',
      name: 'Action 1',
      plugin_package: 'package1',
      description: 'Description 1',
      task_queue: 'queue1',
      json_schema: {
        title: 'Todo1',
        type: 'object',
        required: ['title'],
        properties: {
          title: {type: 'string', title: 'Title', default: 'A new task'},
        },
      },
      uiSchema: {},
    },
    {
      action_id: 'action2',
      name: 'Action 2',
      plugin_package: 'package2',
      description: 'Description 2',
      task_queue: 'queue2',
      json_schema: {
        title: 'Todo2',
        type: 'object',
        required: ['title'],
        properties: {
          title: {type: 'string', title: 'Title', default: 'A new task'},
        },
      },
      uiSchema: {},
    },
  ]

  it('should render the table with the correct data', () => {
    render(
      <UserStorageProvider>
        <ActionsTable schemas={schemas} />
      </UserStorageProvider>,
    )

    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Action ID')).toBeInTheDocument()
    expect(screen.getByText('Plugin Package')).toBeInTheDocument()
    expect(screen.getByText('Description')).toBeInTheDocument()
    expect(screen.getByText('Task Queue')).toBeInTheDocument()

    expect(screen.getByText('Action 1')).toBeInTheDocument()
    expect(screen.getByText('action1')).toBeInTheDocument()
    expect(screen.getByText('package1')).toBeInTheDocument()
    expect(screen.getByText('Description 1')).toBeInTheDocument()
    expect(screen.getByText('queue1')).toBeInTheDocument()

    expect(screen.getByText('Action 2')).toBeInTheDocument()
    expect(screen.getByText('action2')).toBeInTheDocument()
    expect(screen.getByText('package2')).toBeInTheDocument()
    expect(screen.getByText('Description 2')).toBeInTheDocument()
    expect(screen.getByText('queue2')).toBeInTheDocument()
  })
})
