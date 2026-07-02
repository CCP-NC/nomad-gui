import {render, screen} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {UserNotifications} from './UserNotifications'

const mockUseAuth = vi.fn()

vi.mock('../../hooks/useAuth', () => ({
  default: () => mockUseAuth(),
}))

describe('UserNotifications', () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({user: {id: 'user-1'}})
  })

  it('shows a message for unauthenticated users', () => {
    mockUseAuth.mockReturnValue({user: null})

    render(
      <UserNotifications
        notifications={{items: [], isLoading: false, isError: false}}
      />,
    )

    expect(
      screen.getByText('Log in to see your notifications.'),
    ).toBeInTheDocument()
  })

  it('shows an error message when notifications fail to load', () => {
    render(
      <UserNotifications
        notifications={{items: [], isLoading: false, isError: true}}
      />,
    )

    expect(
      screen.getByText('Failed to load notifications.'),
    ).toBeInTheDocument()
  })

  it('renders successfully loaded notifications', () => {
    render(
      <UserNotifications
        notifications={{
          items: [{id: '1', message: 'Notification message'}],
          isLoading: false,
          isError: false,
        }}
      />,
    )

    expect(screen.getByText('Notification message')).toBeInTheDocument()
  })

  it('renders the empty placeholder', () => {
    render(
      <UserNotifications
        notifications={{items: [], isLoading: false, isError: false}}
      />,
    )
    expect(screen.getByText('No user notifications')).toBeInTheDocument()
  })
})
