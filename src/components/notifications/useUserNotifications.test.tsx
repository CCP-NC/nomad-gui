import {act, renderHook, waitFor} from '@testing-library/react'
import {ReactElement, ReactNode} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {OwnershipNotification} from './OwnershipNotification'
import {NotificationsProvider} from './useNotifications'
import {useUserNotifications} from './useUserNotifications'

const mockStream = vi.fn()
const mockUseApi = vi.fn()
const mockSetSeen = vi.fn()

vi.mock('../../api/useApi', () => ({default: () => mockUseApi()}))
vi.mock('../../hooks/useAuth', () => ({
  default: () => ({isAuthenticated: true, isLoading: false, user: {}}),
}))
vi.mock('../userStorage/useUserStorage', () => ({
  useUserStorage: () => [[], mockSetSeen],
}))

function streamResponse(value: unknown, ok = true): Response {
  const payload = `event: notifications\ndata: ${JSON.stringify(value)}\n\n`
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(payload))
      controller.close()
    },
  })
  return new Response(body, {status: ok ? 200 : 500})
}

function wrapper({children}: {children: ReactNode}) {
  return <NotificationsProvider>{children}</NotificationsProvider>
}

describe('useUserNotifications', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseApi.mockReturnValue({stream: mockStream})
  })

  it('fetches all notification sources and maps user ownership resources', async () => {
    mockStream.mockResolvedValue(
      streamResponse({
        notifications: [
          {
            id: 'upload-request',
            source: 'user',
            type: 'ownership_transfer',
            data: {
              event: 'request',
              resource_type: 'upload',
              resource_id: 'upload-1',
              resource_name: 'Project One',
            },
          },
          {
            id: 'group-refused',
            source: 'user',
            type: 'ownership_transfer',
            data: {
              event: 'refused',
              resource_type: 'group',
              resource_id: 'group-1',
              resource_name: 'Group One',
            },
          },
          {
            id: 'other',
            source: 'system',
            type: 'maintenance',
            data: {},
          },
        ],
      }),
    )

    const {result} = renderHook(() => useUserNotifications(), {wrapper})
    await waitFor(() =>
      expect(result.current.allNotifications.isLoading).toBe(false),
    )

    expect(mockStream).toHaveBeenCalledWith(
      'notifications?source=all',
      expect.objectContaining({
        headers: {Accept: 'text/event-stream'},
      }),
    )
    expect(result.current.allNotifications.items).toHaveLength(2)
    expect(result.current.notifications.items).toHaveLength(2)
    const message = result.current.allNotifications.items[1]
      .message as ReactElement
    expect(message.type).toBe(OwnershipNotification)
    expect(message.props).toMatchObject({
      resourceType: 'group',
      resourceId: 'group-1',
      event: 'refused',
    })
  })

  it('reports stream errors', async () => {
    mockStream.mockResolvedValue(streamResponse({}, false))
    const {result} = renderHook(() => useUserNotifications(), {wrapper})
    await waitFor(() => expect(result.current.notifications.isError).toBe(true))
    expect(result.current.notifications.items).toEqual([])
  })

  it('includes job success and failure rows and skips malformed rows', async () => {
    mockStream.mockResolvedValue(
      streamResponse({
        notifications: ['success', 'failure', 'invalid'].map((result) => ({
          id: `job-${result}`,
          source: 'user',
          type: 'upload_process',
          data: {
            resource_type: 'upload',
            resource_id: 'upload-1',
            resource_name: 'Project One',
            process: '_publish_upload',
            result,
          },
        })),
      }),
    )
    const {result} = renderHook(() => useUserNotifications(), {wrapper})
    await waitFor(() =>
      expect(result.current.allNotifications.isLoading).toBe(false),
    )
    expect(result.current.notifications.items.map((item) => item.id)).toEqual([
      'job-success',
      'job-failure',
    ])
    act(() => result.current.markAsSeen('job-success'))
    expect(mockSetSeen).toHaveBeenCalled()

    act(() => result.current.markAllAsSeen())
    const updateSeen = mockSetSeen.mock.calls.at(-1)?.[0]
    expect(updateSeen(['already-seen'])).toEqual([
      'already-seen',
      'job-success',
      'job-failure',
    ])
  })

  it('cancels the old stream when the authenticated API changes', async () => {
    let firstSignal: AbortSignal | undefined
    const firstApi = {
      stream: vi.fn((_url: string, init?: RequestInit) => {
        firstSignal = init?.signal ?? undefined
        return new Promise<Response>(() => {})
      }),
    }
    const secondApi = {stream: vi.fn(() => new Promise<Response>(() => {}))}
    mockUseApi.mockReturnValue(firstApi)

    const {rerender} = renderHook(() => useUserNotifications(), {wrapper})
    await waitFor(() => expect(firstApi.stream).toHaveBeenCalledTimes(1))

    mockUseApi.mockReturnValue(secondApi)
    rerender()
    await waitFor(() => expect(secondApi.stream).toHaveBeenCalledTimes(1))

    expect(firstSignal?.aborted).toBe(true)
  })

  it('reconnects after a stream closes', async () => {
    vi.useFakeTimers()
    mockStream.mockResolvedValue(new Response(''))
    const {unmount} = renderHook(() => useUserNotifications(), {wrapper})

    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(mockStream).toHaveBeenCalledTimes(1)

    await act(async () => {
      vi.advanceTimersByTime(1_000)
      await Promise.resolve()
    })
    expect(mockStream).toHaveBeenCalledTimes(2)
    unmount()
    vi.useRealTimers()
  })
})
