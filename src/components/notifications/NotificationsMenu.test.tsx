import {fireEvent, render, screen, within} from '@testing-library/react'
import {ReactElement, act} from 'react'
import {beforeEach, describe, expect, it} from 'vitest'

import {UserStorageProvider} from '../userStorage/UserStorageProvider'
import {NotificationsMenu} from './NotificationsMenu'
import {systemNotifications} from './useSystemNotifications'

function renderWithStorage(ui: ReactElement) {
  return render(<UserStorageProvider>{ui}</UserStorageProvider>)
}

beforeEach(() => {
  localStorage.clear()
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
      fireEvent.click(
        screen.getByRole('tab', {name: 'System notifications'}),
      ),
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
      fireEvent.click(
        screen.getByRole('tab', {name: 'System notifications'}),
      ),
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
      fireEvent.click(
        screen.getByRole('tab', {name: 'System notifications'}),
      ),
    )

    const region = screen.getByRole('region', {name: 'System notifications'})
    expect(
      within(region).queryAllByRole('button', {name: /close/i}),
    ).toHaveLength(0)
  })
})
