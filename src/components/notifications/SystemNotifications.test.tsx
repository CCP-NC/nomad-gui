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
  it('renders every provided notification', () => {
    render(<SystemNotifications notifications={notifications} />)
    expect(screen.getByText('first message')).toBeInTheDocument()
    expect(screen.getByText('second message')).toBeInTheDocument()
    expect(screen.getByText('third message')).toBeInTheDocument()
  })

  it('renders the placeholder when the list is empty', () => {
    render(<SystemNotifications notifications={[]} />)
    expect(screen.getByText('No system notifications')).toBeInTheDocument()
  })

  it('renders nothing when disablePlaceholder is true and list is empty', () => {
    const {container} = render(
      <SystemNotifications notifications={[]} disablePlaceholder />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('wraps alerts in a labelled region', () => {
    render(<SystemNotifications notifications={notifications} />)
    expect(
      screen.getByRole('region', {name: 'System notifications'}),
    ).toBeInTheDocument()
  })

  it('does not render close buttons when onMarkAsSeen is omitted', () => {
    render(<SystemNotifications notifications={notifications} />)
    expect(
      screen.queryAllByRole('button', {name: /close/i}),
    ).toHaveLength(0)
  })

  it('invokes onMarkAsSeen with the notification id when its close button is clicked', () => {
    const handleMarkAsSeen = vi.fn()
    render(
      <SystemNotifications
        notifications={notifications}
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
