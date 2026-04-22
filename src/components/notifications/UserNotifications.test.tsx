import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {UserNotifications} from './UserNotifications'

describe('UserNotifications', () => {
  it('renders the empty placeholder', () => {
    render(<UserNotifications />)
    expect(screen.getByText('No user notifications')).toBeInTheDocument()
  })
})
