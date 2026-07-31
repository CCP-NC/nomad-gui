import {renderHook, waitFor} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {useNotificationStream} from './useNotificationStream'

function streamResponse(payload: unknown): Response {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(
        new TextEncoder().encode(
          `event: notifications\ndata: ${JSON.stringify(payload)}\n\n`,
        ),
      )
      controller.close()
    },
  })
  return new Response(body)
}

function statusResponse(status: number): Response {
  return new Response(null, {status})
}

describe('useNotificationStream', () => {
  it('delivers parsed notifications to its consumer', async () => {
    const notifications = [
      {
        id: 'notification-1',
        source: 'system' as const,
        type: 'announcement',
        created_at: '2026-07-30T00:00:00Z',
        data: {message: 'Maintenance soon'},
      },
    ]
    const stream = vi.fn().mockResolvedValue(streamResponse({notifications}))
    const onNotifications = vi.fn()
    const onError = vi.fn()

    const {unmount} = renderHook(() =>
      useNotificationStream(stream, {onNotifications, onError}, true),
    )

    await waitFor(() =>
      expect(onNotifications).toHaveBeenCalledWith(notifications),
    )
    expect(onError).not.toHaveBeenCalled()
    unmount()
  })

  it('treats a missing endpoint as unavailable without reporting an error', async () => {
    const stream = vi.fn().mockResolvedValue(statusResponse(404))
    const onNotifications = vi.fn()
    const onError = vi.fn()

    const {unmount} = renderHook(() =>
      useNotificationStream(stream, {onNotifications, onError}, true),
    )

    await waitFor(() => expect(stream).toHaveBeenCalledOnce())
    expect(onError).not.toHaveBeenCalled()
    unmount()
  })

  it('reports unauthorized responses without retrying', async () => {
    const stream = vi.fn().mockResolvedValue(statusResponse(401))
    const onNotifications = vi.fn()
    const onError = vi.fn()

    const {unmount} = renderHook(() =>
      useNotificationStream(stream, {onNotifications, onError}, true),
    )

    await waitFor(() => expect(onError).toHaveBeenCalledOnce())
    expect(stream).toHaveBeenCalledOnce()
    unmount()
  })
})
