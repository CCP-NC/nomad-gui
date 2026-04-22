import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {EmptyNotifications} from './EmptyNotifications'

describe('EmptyNotifications', () => {
  it('renders the given label', () => {
    render(<EmptyNotifications label='No system notifications' />)
    expect(screen.getByText('No system notifications')).toBeInTheDocument()
  })

  it('updates when the label changes', () => {
    const {rerender} = render(<EmptyNotifications label='first' />)
    expect(screen.getByText('first')).toBeInTheDocument()

    rerender(<EmptyNotifications label='second' />)
    expect(screen.getByText('second')).toBeInTheDocument()
    expect(screen.queryByText('first')).not.toBeInTheDocument()
  })
})
