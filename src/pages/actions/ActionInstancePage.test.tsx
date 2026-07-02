import {screen} from '@testing-library/react'
import {beforeEach, vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import ActionInstancePage from './ActionInstancePage'

const useQueryMock = vi.fn()

vi.mock('@tanstack/react-query', async () => {
  const actual = await vi.importActual<typeof import('@tanstack/react-query')>(
    '@tanstack/react-query',
  )
  return {
    ...actual,
    useQuery: (...args: unknown[]) => useQueryMock(...args),
  }
})

vi.mock('@tanstack/react-router', async () => {
  const actual = await vi.importActual<typeof import('@tanstack/react-router')>(
    '@tanstack/react-router',
  )
  return {
    ...actual,
    Outlet: () => <div data-testid='outlet' />,
  }
})

vi.mock('../../api/useApi', () => ({
  default: () => ({}),
}))

vi.mock('../../api/queries', () => ({
  getActionInstanceOptions: () => ({
    queryKey: ['action-instance', 'instance-1'],
    queryFn: vi.fn(),
  }),
  getProjectOwnershipRequestsOptions: () => ({
    queryKey: ['ownership', 'requests'],
    queryFn: vi.fn(),
  }),
}))

vi.mock('../../routes/actions/$instanceId', () => ({
  Route: {
    useParams: () => ({instanceId: 'instance-1'}),
  },
}))

vi.mock('../../components/actions/ActionInstanceControls', () => ({
  default: () => <div data-testid='action-instance-controls' />,
}))

const baseActionInstance = {
  action_id: 'action-id',
  action_instance_id: 'instance-1',
  status: 'SUCCESS',
  input_data: {foo: 'bar'},
  signal_inputs_submitted: [],
}

describe('ActionInstancePage', () => {
  beforeEach(() => {
    useQueryMock.mockReset()
  })

  it('shows conversation history tab when submitted conversation exists', async () => {
    useQueryMock.mockReturnValue({
      data: {
        ...baseActionInstance,
        signal_inputs_submitted: [
          {
            signal_fn_name: 'experiment_approval',
            data: {approved: true},
            timestamp: '2026-04-02T10:42:00Z',
          },
        ],
      },
    })

    await renderWithRouter(<ActionInstancePage />)

    expect(screen.getByRole('tab', {name: /overview/i})).toBeInTheDocument()
    expect(screen.getByRole('tab', {name: /logs/i})).toBeInTheDocument()
    expect(
      screen.getByRole('tab', {name: /conversation history/i}),
    ).toBeInTheDocument()
  })

  it('hides conversation history tab when no submitted conversation exists', async () => {
    useQueryMock.mockReturnValue({
      data: {
        ...baseActionInstance,
        signal_inputs_submitted: [],
      },
    })

    await renderWithRouter(<ActionInstancePage />)

    expect(screen.getByRole('tab', {name: /overview/i})).toBeInTheDocument()
    expect(screen.getByRole('tab', {name: /logs/i})).toBeInTheDocument()
    expect(
      screen.queryByRole('tab', {name: /conversation history/i}),
    ).not.toBeInTheDocument()
  })
})
