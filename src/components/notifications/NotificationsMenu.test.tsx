import {ReactElement} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {act, fireEvent, render, screen, within} from '../../utils/test.helper'
import {NotificationsMenu} from './NotificationsMenu'
import {systemNotifications} from './useSystemNotifications'
import * as systemNotificationsHook from './useSystemNotifications'
import * as userNotificationsHook from './useUserNotifications'

function renderWithStorage(ui: ReactElement) {
  return render(ui)
}

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('NotificationsMenu', () => {
  it('renders only the bell icon button when closed', () => {
    renderWithStorage(<NotificationsMenu />)
    expect(screen.getByRole('button')).toBeInTheDocument()
    expect(
      screen.queryByRole('tab', {name: 'User notifications'}),
    ).not.toBeInTheDocument()
  })

  it('opens the popover with the user tab selected by default', () => {
    vi.spyOn(userNotificationsHook, 'useUserNotifications').mockReturnValue({
      notifications: {items: [], isLoading: false, isError: false},
      allNotifications: {items: [], isLoading: false, isError: false},
      seenIds: [],
      markAsSeen: vi.fn(),
      markAllAsSeen: vi.fn(),
    })

    renderWithStorage(<NotificationsMenu />)
    act(() => fireEvent.click(screen.getByRole('button')))

    expect(
      screen.getByRole('tab', {name: 'User notifications'}),
    ).toHaveAttribute('aria-selected', 'true')
    expect(
      screen.getByRole('tab', {name: 'System notifications'}),
    ).toHaveAttribute('aria-selected', 'false')
    expect(screen.getByText('No user notifications')).toBeInTheDocument()
  })

  it('switches to the system tab and renders the full archive', () => {
    renderWithStorage(<NotificationsMenu />)
    act(() => fireEvent.click(screen.getByRole('button')))
    act(() =>
      fireEvent.click(screen.getByRole('tab', {name: 'System notifications'})),
    )

    expect(
      screen.getByRole('tab', {name: 'System notifications'}),
    ).toHaveAttribute('aria-selected', 'true')

    const region = screen.getByRole('region', {
      name: 'Scrollable system notifications',
    })
    expect(
      within(region).getByText(/only uses cookies that are strictly necessary/),
    ).toBeInTheDocument()
    expect(within(region).queryByRole('alert')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', {name: /Jump to .* notifications/}),
    ).not.toBeInTheDocument()
  })

  it('shows every archived notification regardless of seen state', () => {
    localStorage.setItem(
      'nomad-user-storage',
      JSON.stringify({
        system_notifications: {
          seen: systemNotifications.map((n) => n.id),
        },
      }),
    )

    renderWithStorage(<NotificationsMenu />)
    act(() => fireEvent.click(screen.getByRole('button')))
    act(() =>
      fireEvent.click(screen.getByRole('tab', {name: 'System notifications'})),
    )

    const region = screen.getByRole('region', {
      name: 'Scrollable system notifications',
    })
    expect(
      within(region).getByText(/only uses cookies that are strictly necessary/),
    ).toBeInTheDocument()
    expect(within(region).queryByRole('alert')).not.toBeInTheDocument()
  })

  it('renders the system tab read-only (no close buttons)', () => {
    renderWithStorage(<NotificationsMenu />)
    act(() => fireEvent.click(screen.getByRole('button')))
    act(() =>
      fireEvent.click(screen.getByRole('tab', {name: 'System notifications'})),
    )

    const region = screen.getByRole('region', {
      name: 'Scrollable system notifications',
    })
    expect(
      within(region).queryAllByRole('button', {name: /close/i}),
    ).toHaveLength(0)
  })

  it('virtualizes system notifications in a max-height scroll viewport', () => {
    const notifications = Array.from({length: 11}, (_, index) => ({
      id: String(index + 1),
      severity: 'info' as const,
      message: `System message ${index + 1}`,
    }))
    vi.spyOn(systemNotificationsHook, 'useSystemNotifications').mockReturnValue(
      {
        notifications,
        allNotifications: notifications,
        seenIds: [],
        markAsSeen: vi.fn(),
      },
    )

    renderWithStorage(<NotificationsMenu />)
    act(() =>
      fireEvent.click(screen.getByRole('button', {name: 'notifications'})),
    )
    act(() =>
      fireEvent.click(screen.getByRole('tab', {name: 'System notifications'})),
    )

    expect(screen.getByText('System message 1')).toBeInTheDocument()
    expect(screen.queryByText('System message 10')).not.toBeInTheDocument()
    expect(screen.queryByText('System message 11')).not.toBeInTheDocument()

    expect(
      screen.getByRole('region', {
        name: 'Scrollable system notifications',
      }),
    ).toHaveStyle({maxHeight: '400px'})
  })

  it('shows a badge with the number of unseen user notifications', () => {
    const notifications = [
      {id: '1', message: 'Message 1'},
      {id: '2', message: 'Message 2'},
    ]
    const markAllAsSeen = vi.fn()
    vi.spyOn(userNotificationsHook, 'useUserNotifications').mockReturnValue({
      notifications: {items: notifications, isLoading: false, isError: false},
      allNotifications: {
        items: notifications,
        isLoading: false,
        isError: false,
      },
      seenIds: [],
      markAsSeen: vi.fn(),
      markAllAsSeen,
    })

    renderWithStorage(<NotificationsMenu />)

    const badge = screen.getByTestId('notifications-badge')
    expect(badge).toHaveTextContent('2')

    act(() =>
      fireEvent.click(screen.getByRole('button', {name: 'notifications'})),
    )
    act(() =>
      fireEvent.click(screen.getByRole('button', {name: 'Mark all as read'})),
    )
    expect(markAllAsSeen).toHaveBeenCalledOnce()
  })

  it('virtualizes user notifications in a max-height scroll viewport', () => {
    const notifications = Array.from({length: 11}, (_, index) => ({
      id: String(index + 1),
      message: `Message ${index + 1}`,
    }))
    vi.spyOn(userNotificationsHook, 'useUserNotifications').mockReturnValue({
      notifications: {items: notifications, isLoading: false, isError: false},
      allNotifications: {
        items: notifications,
        isLoading: false,
        isError: false,
      },
      seenIds: [],
      markAsSeen: vi.fn(),
      markAllAsSeen: vi.fn(),
    })

    renderWithStorage(<NotificationsMenu />)
    act(() =>
      fireEvent.click(screen.getByRole('button', {name: 'notifications'})),
    )

    expect(screen.getByTestId('notifications-badge')).toHaveTextContent('11')
    expect(screen.getByText('Message 1')).toBeInTheDocument()
    expect(screen.queryByText('Message 10')).not.toBeInTheDocument()
    expect(screen.queryByText('Message 11')).not.toBeInTheDocument()
    const scrollableList = screen.getByRole('region', {
      name: 'Scrollable user notifications',
    })
    expect(scrollableList).toHaveAttribute('tabindex', '0')
    expect(scrollableList).toHaveStyle({maxHeight: '400px'})
  })
})
