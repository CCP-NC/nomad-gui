import {act, renderHook} from '@testing-library/react'
import {ReactNode} from 'react'
import {beforeEach, describe, expect, it} from 'vitest'

import {LocalStorageProvider} from '../localStorage/LocalStorageProvider'
import {LOCAL_STORAGE_KEY} from '../userStorage/StorageBackend'
import {
  systemNotifications,
  useSystemNotifications,
} from './useSystemNotifications'

function wrapper({children}: {children: ReactNode}) {
  return <LocalStorageProvider>{children}</LocalStorageProvider>
}

beforeEach(() => {
  localStorage.clear()
})

describe('useSystemNotifications', () => {
  it('returns the full hard-coded list as allNotifications', () => {
    const {result} = renderHook(() => useSystemNotifications(), {wrapper})
    expect(result.current.allNotifications).toBe(systemNotifications)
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
    expect(result.current.notifications.map((n) => n.id)).not.toContain(
      firstId,
    )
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
    expect(result.current.notifications.map((n) => n.id)).not.toContain(
      firstId,
    )
  })
})
