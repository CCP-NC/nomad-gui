import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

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
      signal_input_requests: [],
      signal_inputs_submitted: [],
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
      signal_input_requests: [],
      signal_inputs_submitted: [],
      created_at: '2022-01-01T00:00:00Z',
      updated_at: '2022-01-01T00:00:00Z',
    },
  ]

  it('should render the table with the correct data', async () => {
    await renderWithRouter(
      <ActionsTable
        actions={actions}
        total={actions.length}
        fetchNextPage={() => {}}
        hasNextPage={false}
        isFetchingNextPage={false}
      />,
    )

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

  it('does not sort when clicking sortable-looking headers', async () => {
    const user = userEvent.setup()
    await renderWithRouter(
      <ActionsTable
        actions={actions}
        total={actions.length}
        fetchNextPage={() => {}}
        hasNextPage={false}
        isFetchingNextPage={false}
      />,
    )

    const linksBefore = screen.getAllByRole('button', {name: /^(1|2)$/})
    expect(linksBefore[0]).toHaveTextContent('1')
    expect(linksBefore[1]).toHaveTextContent('2')

    await user.click(screen.getByText('Create Time'))

    const linksAfter = screen.getAllByRole('button', {name: /^(1|2)$/})
    expect(linksAfter[0]).toHaveTextContent('1')
    expect(linksAfter[1]).toHaveTextContent('2')
  })

  it('fetches next page when load more is clicked', async () => {
    const fetchNextPage = vi.fn()
    const user = userEvent.setup()

    await renderWithRouter(
      <ActionsTable
        actions={actions}
        total={100}
        fetchNextPage={fetchNextPage}
        hasNextPage={true}
        isFetchingNextPage={false}
      />,
    )

    await user.click(screen.getByRole('button', {name: /load more/i}))
    expect(fetchNextPage).toHaveBeenCalledTimes(1)
  })
})
