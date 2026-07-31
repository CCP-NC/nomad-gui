import {ReactElement} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {act, fireEvent, render, screen, within} from '../../utils/test.helper'
import {NotificationsMenu} from './NotificationsMenu'
import {systemNotifications} from './useSystemNotifications'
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

    const region = screen.getByRole('region', {name: 'System notifications'})
    expect(within(region).getAllByRole('alert')).toHaveLength(
      systemNotifications.length,
    )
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

    const region = screen.getByRole('region', {name: 'System notifications'})
    expect(within(region).getAllByRole('alert')).toHaveLength(
      systemNotifications.length,
    )
  })

  it('renders the system tab read-only (no close buttons)', () => {
    renderWithStorage(<NotificationsMenu />)
    act(() => fireEvent.click(screen.getByRole('button')))
    act(() =>
      fireEvent.click(screen.getByRole('tab', {name: 'System notifications'})),
    )

    const region = screen.getByRole('region', {name: 'System notifications'})
    expect(
      within(region).queryAllByRole('button', {name: /close/i}),
    ).toHaveLength(0)
  })

  it('shows a badge with the number of unseen user notifications', () => {
    const notifications = [
      {id: '1', message: 'Message 1'},
      {id: '2', message: 'Message 2'},
    ]
    vi.spyOn(userNotificationsHook, 'useUserNotifications').mockReturnValue({
      notifications: {items: notifications, isLoading: false, isError: false},
      allNotifications: {
        items: notifications,
        isLoading: false,
        isError: false,
      },
      seenIds: [],
      markAsSeen: vi.fn(),
    })

    renderWithStorage(<NotificationsMenu />)

    const badge = screen.getByTestId('notifications-badge')
    expect(badge).toHaveTextContent('2')
  })
})
