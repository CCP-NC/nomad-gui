import {fireEvent, render, screen} from '@testing-library/react'
import {act} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {SystemNotificationItem} from './SystemNotification'
import {SystemNotifications} from './SystemNotifications'

const notifications: SystemNotificationItem[] = [
  {id: 'a', severity: 'info', message: 'first message'},
  {id: 'b', severity: 'warning', message: 'second message'},
  {id: 'c', severity: 'error', message: 'third message'},
]

describe('SystemNotifications', () => {
  it('renders all notifications when seenIds is empty', () => {
    render(<SystemNotifications notifications={notifications} seenIds={[]} />)
    expect(screen.getByText('first message')).toBeInTheDocument()
    expect(screen.getByText('second message')).toBeInTheDocument()
    expect(screen.getByText('third message')).toBeInTheDocument()
  })

  it('renders all notifications regardless of seenIds when disableSeen is false', () => {
    render(
      <SystemNotifications
        notifications={notifications}
        seenIds={['a', 'b']}
      />,
    )
    expect(screen.getByText('first message')).toBeInTheDocument()
    expect(screen.getByText('second message')).toBeInTheDocument()
    expect(screen.getByText('third message')).toBeInTheDocument()
  })

  it('hides seen notifications when disableSeen is true', () => {
    render(
      <SystemNotifications
        notifications={notifications}
        seenIds={['a', 'b']}
        disableSeen
      />,
    )
    expect(screen.queryByText('first message')).not.toBeInTheDocument()
    expect(screen.queryByText('second message')).not.toBeInTheDocument()
    expect(screen.getByText('third message')).toBeInTheDocument()
  })

  it('renders the placeholder when the list is empty', () => {
    render(<SystemNotifications notifications={[]} seenIds={[]} />)
    expect(screen.getByText('No system notifications')).toBeInTheDocument()
  })

  it('renders the placeholder when disableSeen hides every notification', () => {
    render(
      <SystemNotifications
        notifications={notifications}
        seenIds={['a', 'b', 'c']}
        disableSeen
      />,
    )
    expect(screen.getByText('No system notifications')).toBeInTheDocument()
  })

  it('renders nothing when disablePlaceholder is true and list is empty', () => {
    const {container} = render(
      <SystemNotifications
        notifications={[]}
        seenIds={[]}
        disablePlaceholder
      />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('wraps alerts in a labelled region', () => {
    render(<SystemNotifications notifications={notifications} seenIds={[]} />)
    expect(
      screen.getByRole('region', {name: 'System notifications'}),
    ).toBeInTheDocument()
  })

  it('does not render close buttons when onMarkAsSeen is omitted', () => {
    render(<SystemNotifications notifications={notifications} seenIds={[]} />)
    expect(
      screen.queryAllByRole('button', {name: /close/i}),
    ).toHaveLength(0)
  })

  it('invokes onMarkAsSeen with the notification id when its close button is clicked', () => {
    const handleMarkAsSeen = vi.fn()
    render(
      <SystemNotifications
        notifications={notifications}
        seenIds={[]}
        onMarkAsSeen={handleMarkAsSeen}
      />,
    )
    const closeButtons = screen.getAllByRole('button', {name: /close/i})
    expect(closeButtons).toHaveLength(notifications.length)

    act(() => fireEvent.click(closeButtons[1]))
    expect(handleMarkAsSeen).toHaveBeenCalledTimes(1)
    expect(handleMarkAsSeen).toHaveBeenCalledWith('b')
  })
})
