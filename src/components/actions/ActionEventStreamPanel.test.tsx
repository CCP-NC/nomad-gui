import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, expect, it, vi} from 'vitest'

import type {ActionResponse} from '../../hooks/useActions'
import ActionEventStreamPanel from './ActionEventStreamPanel'

const useActionEventStreamMock = vi.fn()
vi.mock('./useActionEventStream', () => ({
  useActionEventStream: (...args: unknown[]) =>
    useActionEventStreamMock(...args),
}))

const baseAction: ActionResponse = {
  action_instance_id: 'instance-1',
  action_id: 'action-1',
  status: 'RUNNING',
  upload_id: 'upload-1',
  results: {},
  input_data: {},
  signal_input_requests: [],
  signal_inputs_submitted: [],
  created_at: '2026-05-20T16:00:00Z',
  updated_at: '2026-05-20T16:00:03Z',
}

beforeEach(() => {
  useActionEventStreamMock.mockReset()
})

it('merges adjacent output deltas only when stable event metadata matches', async () => {
  useActionEventStreamMock.mockReturnValue({
    status: 'live',
    error: null,
    events: [
      {
        offset: 1,
        event: {
          type: 'output_delta',
          name: 'assistant_message',
          message: 'Hello ',
          severity: 'info',
          timestamp: '2026-05-20T16:00:00Z',
          data: {agent: 'sandbox', turn: 1},
          terminal: false,
        },
      },
      {
        offset: 2,
        event: {
          type: 'output_delta',
          name: 'assistant_message',
          message: 'world',
          severity: 'info',
          timestamp: '2026-05-20T16:00:01Z',
          data: {turn: 1, agent: 'sandbox'},
          terminal: false,
        },
      },
      {
        offset: 3,
        event: {
          type: 'output_delta',
          name: 'assistant_message',
          message: 'second',
          severity: 'info',
          timestamp: '2026-05-20T16:00:02Z',
          data: {agent: 'sandbox', turn: 2},
          terminal: false,
        },
      },
    ],
  })

  render(<ActionEventStreamPanel action={baseAction} />)

  await userEvent.click(screen.getByText('Live Events'))

  expect(screen.getByText('Hello world')).toBeInTheDocument()
  expect(screen.getByText('second')).toBeInTheDocument()
  expect(screen.getAllByText('assistant_message')).toHaveLength(2)
})

it('replaces adjacent progress events with the same operation id', async () => {
  useActionEventStreamMock.mockReturnValue({
    status: 'live',
    error: null,
    events: [
      {
        offset: 1,
        event: {
          type: 'message',
          name: 'download_model',
          operation_id: 'download:model-1',
          message: 'Downloading model...',
          progress: 25,
          severity: 'info',
          timestamp: '2026-05-20T16:00:00Z',
          data: {},
          terminal: false,
        },
      },
      {
        offset: 2,
        event: {
          type: 'message',
          name: 'download_model',
          operation_id: 'download:model-1',
          message: 'Model downloaded.',
          progress: 100,
          severity: 'success',
          timestamp: '2026-05-20T16:00:01Z',
          data: {},
          terminal: false,
        },
      },
    ],
  })

  render(<ActionEventStreamPanel action={baseAction} />)

  await userEvent.click(screen.getByText('Live Events'))

  expect(screen.queryByText('Downloading model...')).not.toBeInTheDocument()
  expect(screen.getByText('Model downloaded.')).toBeInTheDocument()
  expect(screen.getByText('100%')).toBeInTheDocument()
  expect(
    screen.getByRole('progressbar', {name: 'download_model progress'}),
  ).toHaveAttribute('aria-valuenow', '100')
  expect(screen.getAllByText('download_model')).toHaveLength(1)
})

it('does not merge progress events without an operation id', async () => {
  useActionEventStreamMock.mockReturnValue({
    status: 'live',
    error: null,
    events: [
      {
        offset: 1,
        event: {
          type: 'message',
          name: 'download_model',
          message: 'First download',
          progress: 25,
          severity: 'info',
          timestamp: '2026-05-20T16:00:00Z',
          data: {},
          terminal: false,
        },
      },
      {
        offset: 2,
        event: {
          type: 'message',
          name: 'download_model',
          message: 'Second download',
          progress: 50,
          severity: 'info',
          timestamp: '2026-05-20T16:00:01Z',
          data: {},
          terminal: false,
        },
      },
    ],
  })

  render(<ActionEventStreamPanel action={baseAction} />)

  await userEvent.click(screen.getByText('Live Events'))

  expect(screen.getByText('First download')).toBeInTheDocument()
  expect(screen.getByText('Second download')).toBeInTheDocument()
  expect(screen.getAllByText('download_model')).toHaveLength(2)
})

it('does not merge progress events from different operations', async () => {
  useActionEventStreamMock.mockReturnValue({
    status: 'live',
    error: null,
    events: [
      {
        offset: 1,
        event: {
          type: 'message',
          name: 'download_model',
          operation_id: 'download:model-1',
          message: 'First model',
          progress: 25,
          severity: 'info',
          timestamp: '2026-05-20T16:00:00Z',
          data: {},
          terminal: false,
        },
      },
      {
        offset: 2,
        event: {
          type: 'message',
          name: 'download_model',
          operation_id: 'download:model-2',
          message: 'Second model',
          progress: 50,
          severity: 'info',
          timestamp: '2026-05-20T16:00:01Z',
          data: {},
          terminal: false,
        },
      },
    ],
  })

  render(<ActionEventStreamPanel action={baseAction} />)

  await userEvent.click(screen.getByText('Live Events'))

  expect(screen.getByText('First model')).toBeInTheDocument()
  expect(screen.getByText('Second model')).toBeInTheDocument()
  expect(screen.getAllByText('download_model')).toHaveLength(2)
})
