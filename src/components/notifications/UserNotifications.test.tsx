import {fireEvent, render, screen} from '@testing-library/react'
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

  it('explains the mark-as-read icon with a tooltip', async () => {
    render(
      <UserNotifications
        notifications={{
          items: [{id: '1', message: 'Notification message'}],
          isLoading: false,
          isError: false,
        }}
        onMarkAsSeen={vi.fn()}
      />,
    )

    fireEvent.mouseOver(screen.getByRole('button', {name: 'Mark as read'}))
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Mark as read')
  })

  it('groups notifications under date headers', () => {
    const daysAgo = (days: number) => {
      const date = new Date()
      date.setHours(12, 0, 0, 0)
      date.setDate(date.getDate() - days)
      return date.toISOString()
    }
    render(
      <UserNotifications
        notifications={{
          items: [
            {
              id: '1',
              message: 'First',
              createdAt: daysAgo(3),
            },
            {
              id: '2',
              message: 'Second',
              createdAt: daysAgo(6),
            },
            {
              id: '3',
              message: 'Third',
              createdAt: daysAgo(15),
            },
          ],
          isLoading: false,
          isError: false,
        }}
        groupByDate
      />,
    )

    expect(screen.getAllByText('Last week')).toHaveLength(1)
    expect(screen.getByText('Last month')).toBeInTheDocument()
  })

  it('sticks the active date header to the scroll container', () => {
    render(
      <UserNotifications
        notifications={{
          items: [
            {
              id: '1',
              message: 'Notification message',
              createdAt: new Date().toISOString(),
            },
          ],
          isLoading: false,
          isError: false,
        }}
        groupByDate
        virtualized
        viewportHeight={400}
      />,
    )

    const list = screen.getByRole('region', {
      name: 'Scrollable user notifications',
    })
    const stickyHeader = screen.getByRole('button', {
      name: 'Jump to Today notifications',
    })
    const stickyWrapper = stickyHeader.parentElement?.parentElement
    expect(stickyWrapper?.parentElement).toBe(list)
    expect(stickyWrapper).toHaveStyle({position: 'sticky', top: '0px'})
    fireEvent.click(stickyHeader)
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
