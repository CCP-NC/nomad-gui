import {screen} from '@testing-library/react'
import {beforeEach, vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import ActionInstancePreviewDrawer from './ActionInstancePreviewDrawer'

const useQueryMock = vi.fn()
const mockInvalidateQueries = vi.fn()
const mockResetQueries = vi.fn()

vi.mock('@tanstack/react-query', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-query')>()

  return {
    ...actual,
    useQuery: (...args: unknown[]) => useQueryMock(...args),
    useQueryClient: () => ({
      invalidateQueries: mockInvalidateQueries,
      resetQueries: mockResetQueries,
    }),
  }
})

vi.mock('../../api/useApi', () => ({
  default: () => ({}),
}))

vi.mock('../../api/queries', () => ({
  getActionEventStreamAvailabilityOptions: () => ({
    queryKey: ['action-event-stream-availability', 'instance-1'],
    queryFn: vi.fn(),
  }),
  getActionInstanceOptions: () => ({
    queryKey: ['action-instance', 'instance-1'],
    queryFn: vi.fn(),
  }),
}))

vi.mock('../../components/actions/ActionEventStreamPanel', () => ({
  default: () => <div data-testid='action-event-stream-panel' />,
}))

vi.mock('../../components/actions/ActionInstanceControls', () => ({
  default: () => <div data-testid='action-instance-controls' />,
}))

vi.mock('../../components/actions/ActionUserInputBanner', () => ({
  default: () => <div data-testid='action-user-input-banner' />,
}))

vi.mock('../../components/fileviewer/JsonViewer', () => ({
  default: () => <span data-testid='json-viewer' />,
}))

vi.mock('../../components/misc/ProcessStatus', () => ({
  default: () => <span data-testid='process-status' />,
}))

const baseActionInstance = {
  action_id: 'action-id',
  action_instance_id: 'instance-1',
  upload_id: 'upload-1',
  status: 'SUCCESS',
  created_at: '2026-04-01T10:00:00Z',
  updated_at: '2026-04-02T10:00:00Z',
  input_data: {foo: 'bar'},
  results: {ok: true},
  signal_input_requests: [],
  signal_inputs_submitted: [],
}

describe('ActionInstancePreviewDrawer conversation summary', () => {
  beforeEach(() => {
    useQueryMock.mockReset()
    mockInvalidateQueries.mockReset()
    mockResetQueries.mockReset()
  })

  it('renders conversation summary box with link to conversation tab when history exists', async () => {
    useQueryMock
      .mockReturnValueOnce({
        data: {
          ...baseActionInstance,
          signal_inputs_submitted: [
            {
              signal_fn_name: 'experiment_approval',
              data: {approved: false},
              timestamp: '2026-04-02T10:42:00Z',
            },
            {
              signal_fn_name: 'experiment_approval',
              data: {approved: true},
              timestamp: '2026-04-02T11:42:00Z',
            },
            {
              signal_fn_name: 'experiment_approval',
              data: {approved: true},
              timestamp: '2026-04-02T12:42:00Z',
            },
          ],
        },
        isLoading: false,
        error: null,
      })
      .mockReturnValueOnce({
        data: true,
        isLoading: false,
        error: null,
      })

    await renderWithRouter(
      <ActionInstancePreviewDrawer
        open
        instanceId='instance-1'
        onClose={vi.fn()}
      />,
    )

    expect(screen.getByText('Conversation History')).toBeInTheDocument()
    expect(screen.getByText(/3 turns - last at/i)).toBeInTheDocument()
    expect(
      screen.getByText('experiment_approval - Response sent'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', {name: /view full/i})).toHaveAttribute(
      'href',
      '/actions/instance-1/conversation',
    )
    expect(screen.getByTestId('action-event-stream-panel')).toBeInTheDocument()
  })

  it('does not render conversation summary box when history does not exist', async () => {
    useQueryMock
      .mockReturnValueOnce({
        data: baseActionInstance,
        isLoading: false,
        error: null,
      })
      .mockReturnValueOnce({
        data: false,
        isLoading: false,
        error: null,
      })

    await renderWithRouter(
      <ActionInstancePreviewDrawer
        open
        instanceId='instance-1'
        onClose={vi.fn()}
      />,
    )

    expect(
      screen.queryByRole('link', {name: /view full/i}),
    ).not.toBeInTheDocument()
    expect(screen.queryByText(/Response sent/i)).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('action-event-stream-panel'),
    ).not.toBeInTheDocument()
  })
})
