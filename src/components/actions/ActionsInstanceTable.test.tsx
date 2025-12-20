import {screen} from '@testing-library/react'

import {renderWithRouter} from '../../utils/test.helper'
import ActionsTable from './ActionsInstanceTable'

describe('ActionsTable', () => {
  const actions = [
    {
      action_instance_id: '1',
      action_id: 'action1',
      status: 'SUCCESS',
      upload_id: 'project1',
      results: {},
      input_data: {},
      created_at: '2022-01-01T00:00:00Z',
      updated_at: '2022-01-01T00:00:00Z',
    },
    {
      action_instance_id: '2',
      action_id: 'action2',
      status: 'RUNNING',
      upload_id: 'project2',
      results: {},
      input_data: {},
      created_at: '2022-01-01T00:00:00Z',
      updated_at: '2022-01-01T00:00:00Z',
    },
  ]

  it('should render the table with the correct data', async () => {
    await renderWithRouter(<ActionsTable actions={actions} />)

    expect(screen.getByText('Action Instance ID')).toBeInTheDocument()
    expect(screen.getByText('Action ID')).toBeInTheDocument()
    expect(screen.getByText('Project ID')).toBeInTheDocument()
    expect(screen.getByText('Status')).toBeInTheDocument()
    expect(screen.getByText('Create Time')).toBeInTheDocument()
    expect(screen.getByText('Update Time')).toBeInTheDocument()

    expect(screen.getAllByText('1')[0]).toBeInTheDocument()
    expect(screen.getByText('action1')).toBeInTheDocument()
    expect(screen.getByText('project1')).toBeInTheDocument()
    expect(screen.getByLabelText('processed')).toBeInTheDocument()

    expect(screen.getAllByText('2')[0]).toBeInTheDocument()
    expect(screen.getByText('action2')).toBeInTheDocument()
    expect(screen.getByText('project2')).toBeInTheDocument()
    expect(screen.getByLabelText('processing')).toBeInTheDocument()
  })
})
