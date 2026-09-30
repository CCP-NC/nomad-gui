import {fireEvent, render, screen} from '@testing-library/react'
import {act} from 'react'
import {describe, expect, it, vi} from 'vitest'

import SystemNotification, {SystemNotificationItem} from './SystemNotification'

const baseNotification: SystemNotificationItem = {
  id: 'example',
  severity: 'info',
  message: 'Hello world',
}

describe('SystemNotification', () => {
  it('renders the message', () => {
    render(<SystemNotification notification={baseNotification} />)
    expect(screen.getByText('Hello world')).toBeInTheDocument()
  })

  it('renders a ReactNode message', () => {
    render(
      <SystemNotification
        notification={{
          ...baseNotification,
          message: <span data-testid='custom'>custom node</span>,
        }}
      />,
    )
    expect(screen.getByTestId('custom')).toHaveTextContent('custom node')
  })

  it.each(['info', 'warning', 'error', 'success'] as const)(
    'applies %s severity to the alert',
    (severity) => {
      render(
        <SystemNotification notification={{...baseNotification, severity}} />,
      )
      const alert = screen.getByRole('alert')
      expect(alert.className).toMatch(
        new RegExp(
          `MuiAlert-standard${severity[0].toUpperCase()}${severity.slice(1)}`,
        ),
      )
    },
  )

  it('does not render a close button when onClose is omitted', () => {
    render(<SystemNotification notification={baseNotification} />)
    expect(
      screen.queryByRole('button', {name: /close/i}),
    ).not.toBeInTheDocument()
  })

  it('renders a close button and invokes onClose when clicked', () => {
    const handleClose = vi.fn()
    render(
      <SystemNotification
        notification={baseNotification}
        onClose={handleClose}
      />,
    )
    const closeButton = screen.getByRole('button', {name: /close/i})
    expect(closeButton).toBeInTheDocument()
    act(() => fireEvent.click(closeButton))
    expect(handleClose).toHaveBeenCalledTimes(1)
  })
})
