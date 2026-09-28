import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {
  NotificationDateHeader,
  getNotificationDateGroup,
  sortNotificationsByDate,
} from './NotificationDateHeader'

describe('notification date groups', () => {
  const now = new Date('2026-09-21T12:00:00')

  it('uses relative labels for today and yesterday', () => {
    expect(getNotificationDateGroup('2026-09-21T08:00:00', now).label).toBe(
      'Today',
    )
    expect(getNotificationDateGroup('2026-09-20T08:00:00', now).label).toBe(
      'Yesterday',
    )
  })

  it('groups dates from the last week and month', () => {
    expect(getNotificationDateGroup('2026-09-16T12:00:00', now).label).toBe(
      'Last week',
    )
    expect(getNotificationDateGroup('2026-09-01T12:00:00', now).label).toBe(
      'Last month',
    )
  })

  it('groups old and missing timestamps together', () => {
    expect(getNotificationDateGroup('2025-01-10T12:00:00', now)).toEqual({
      key: 'older',
      label: 'Older',
    })
    expect(getNotificationDateGroup(undefined, now)).toEqual({
      key: 'older',
      label: 'Older',
    })
  })

  it('orders notifications from newest to oldest with undated items last', () => {
    const notifications = [
      {id: 'older', createdAt: '2025-01-01T00:00:00Z'},
      {id: 'undated'},
      {id: 'newer', createdAt: '2026-01-01T00:00:00Z'},
    ]

    expect(
      sortNotificationsByDate(notifications).map((item) => item.id),
    ).toEqual(['newer', 'older', 'undated'])
  })

  it('renders a sticky header', () => {
    render(<NotificationDateHeader groupKey='today' label='Today' />)

    expect(screen.getByText('Today').parentElement).toHaveStyle({
      position: 'sticky',
      top: '0px',
    })
  })

  it('jumps directly to its group when clicked', () => {
    const onGroupSelect = vi.fn()
    render(
      <NotificationDateHeader
        groupKey='last-week'
        label='Last week'
        onGroupSelect={onGroupSelect}
      />,
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Jump to Last week notifications',
      }),
    )

    expect(onGroupSelect).toHaveBeenCalledWith('last-week')
  })
})
