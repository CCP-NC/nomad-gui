import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {render, screen, waitFor} from '@testing-library/react'
import React from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import ActionLogsStream from './ActionLogsStream'

const getActionLogsQueryMock = vi.fn()

vi.mock('../../api/useApi', () => ({
  __esModule: true,
  default: () => ({}),
}))

vi.mock('./useActionLogStream', () => ({
  __esModule: true,
  useActionLogStream: vi.fn(),
}))

vi.mock('../../api/queries', () => ({
  __esModule: true,
  getActionLogsOptions: (...args: unknown[]) => getActionLogsQueryMock(...args),
}))

function renderWithQueryClient(ui: React.ReactElement) {
  const queryClient = new QueryClient()
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  )
}

describe('ActionLogsStream truncation warning', () => {
  beforeEach(() => {
    getActionLogsQueryMock.mockReset()
  })

  it('shows warning when backend first line is not 1', async () => {
    getActionLogsQueryMock.mockReturnValue({
      queryKey: ['action-instance-logs', 'workflow-1'],
      queryFn: async () => ({logs: 'line 3\\nline 4\\n', firstLine: 3}),
      retry: false,
    })

    renderWithQueryClient(
      <ActionLogsStream instanceId='workflow-1' status='SUCCESS' />,
    )

    expect(
      await screen.findByText(
        'Showing logs from line 3. Earlier lines are not included.',
      ),
    ).toBeInTheDocument()
  })

  it('does not show warning when backend first line is 1', async () => {
    getActionLogsQueryMock.mockReturnValue({
      queryKey: ['action-instance-logs', 'workflow-1'],
      queryFn: async () => ({logs: 'line 1\\nline 2\\n', firstLine: 1}),
      retry: false,
    })

    renderWithQueryClient(
      <ActionLogsStream instanceId='workflow-1' status='SUCCESS' />,
    )

    await waitFor(() => {
      expect(getActionLogsQueryMock).toHaveBeenCalledTimes(1)
    })
    expect(
      screen.queryByText(/Showing logs from line/i),
    ).not.toBeInTheDocument()
  })
})

describe('ActionLogsStream empty states', () => {
  beforeEach(() => {
    getActionLogsQueryMock.mockReset()
  })

  it('shows connecting message while waiting for non-stream response', async () => {
    getActionLogsQueryMock.mockReturnValue({
      queryKey: ['action-instance-logs', 'workflow-1'],
      queryFn: () => new Promise(() => {}),
      retry: false,
    })

    renderWithQueryClient(
      <ActionLogsStream instanceId='workflow-1' status='SUCCESS' />,
    )

    expect(
      await screen.findByText('Connecting to log stream'),
    ).toBeInTheDocument()
  })

  it('shows empty logs message when finished action has zero log lines', async () => {
    getActionLogsQueryMock.mockReturnValue({
      queryKey: ['action-instance-logs', 'workflow-1'],
      queryFn: async () => ({logs: '', firstLine: 1}),
      retry: false,
    })

    renderWithQueryClient(
      <ActionLogsStream instanceId='workflow-1' status='SUCCESS' />,
    )

    expect(
      await screen.findByText('This action does not contain logs'),
    ).toBeInTheDocument()
  })
})
