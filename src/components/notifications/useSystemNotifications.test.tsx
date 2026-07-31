import {act, renderHook, waitFor} from '@testing-library/react'
import {ReactNode} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {LocalStorageProvider} from '../localStorage/LocalStorageProvider'
import {LOCAL_STORAGE_KEY} from '../userStorage/StorageBackend'
import {NotificationsProvider} from './useNotifications'
import {
  systemNotifications,
  useSystemNotifications,
} from './useSystemNotifications'

const mockStream = vi.fn()
vi.mock('../../api/useApi', () => ({default: () => ({stream: mockStream})}))
vi.mock('../../hooks/useAuth', () => ({
  default: () => ({isAuthenticated: true, isLoading: false, user: {}}),
}))

function wrapper({children}: {children: ReactNode}) {
  return (
    <LocalStorageProvider>
      <NotificationsProvider>{children}</NotificationsProvider>
    </LocalStorageProvider>
  )
}

beforeEach(() => {
  localStorage.clear()
  mockStream.mockReset()
  mockStream.mockResolvedValue(
    new Response('event: notifications\ndata: {"notifications": []}\n\n'),
  )
})

describe('useSystemNotifications', () => {
  it('returns the full hard-coded list as allNotifications', () => {
    const {result} = renderHook(() => useSystemNotifications(), {wrapper})
    expect(result.current.allNotifications).toBe(systemNotifications)
  })

  it('adds valid API system notifications to allNotifications', async () => {
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          new TextEncoder().encode(
            `event: notifications\ndata: ${JSON.stringify({
              notifications: [
                {
                  id: 'maintenance',
                  source: 'system',
                  type: 'announcement',
                  created_at: '2026-07-30T00:00:00Z',
                  data: {severity: 'warning', message: 'Maintenance soon'},
                },
                {
                  id: 'unsupported',
                  source: 'system',
                  type: 'unknown',
                  created_at: '2026-07-30T00:00:00Z',
                  data: {},
                },
              ],
            })}\n\n`,
          ),
        )
        controller.close()
      },
    })
    mockStream.mockResolvedValue(new Response(body))

    const {result} = renderHook(() => useSystemNotifications(), {wrapper})
    await waitFor(() =>
      expect(result.current.allNotifications).toHaveLength(
        systemNotifications.length + 1,
      ),
    )
    expect(result.current.allNotifications.at(-1)).toMatchObject({
      id: 'maintenance',
      severity: 'warning',
      message: 'Maintenance soon',
    })
  })

  it('returns all notifications when none have been seen', () => {
    const {result} = renderHook(() => useSystemNotifications(), {wrapper})
    expect(result.current.notifications).toEqual(systemNotifications)
    expect(result.current.seenIds).toEqual([])
  })

  it('marks a notification as seen and filters it from notifications', () => {
    const {result} = renderHook(() => useSystemNotifications(), {wrapper})
    const firstId = systemNotifications[0].id

    act(() => result.current.markAsSeen(firstId))

    expect(result.current.seenIds).toEqual([firstId])
    expect(result.current.notifications.map((n) => n.id)).not.toContain(firstId)
    // allNotifications is unaffected
    expect(result.current.allNotifications).toBe(systemNotifications)
  })

  it('does not duplicate ids when marking an already-seen notification again', () => {
    const {result} = renderHook(() => useSystemNotifications(), {wrapper})
    const firstId = systemNotifications[0].id

    act(() => result.current.markAsSeen(firstId))
    act(() => result.current.markAsSeen(firstId))

    expect(result.current.seenIds).toEqual([firstId])
  })

  it('accumulates multiple seen ids', () => {
    const {result} = renderHook(() => useSystemNotifications(), {wrapper})

    act(() => result.current.markAsSeen('first-id'))
    act(() => result.current.markAsSeen('second-id'))

    expect(result.current.seenIds).toEqual(['first-id', 'second-id'])
  })

  it('persists seen ids in browser-wide localStorage', () => {
    const {result} = renderHook(() => useSystemNotifications(), {wrapper})
    const firstId = systemNotifications[0].id

    act(() => result.current.markAsSeen(firstId))

    const stored = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}')
    expect(stored.system_notifications.seen).toEqual([firstId])
  })

  it('hydrates seen ids from localStorage on mount', () => {
    const firstId = systemNotifications[0].id
    localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify({system_notifications: {seen: [firstId]}}),
    )

    const {result} = renderHook(() => useSystemNotifications(), {wrapper})

    expect(result.current.seenIds).toEqual([firstId])
    expect(result.current.notifications.map((n) => n.id)).not.toContain(firstId)
  })
})
