import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import CopyToClipboard from './CopyToClipboard'

describe('CopyToClipboard', () => {
  it('renders and copies the given value to the clipboard', async () => {
    const writeText = vi.fn().mockImplementation(() => Promise.resolve())
    Object.assign(window.navigator, {
      clipboard: {
        writeText,
      },
    })
    render(
      <CopyToClipboard
        value='hello'
        tooltipProps={{enterDelay: 0, leaveDelay: 0}}
      />,
    )
    const button = screen.getByRole('button')
    expect(button).toBeInTheDocument()
    await userEvent.hover(button)
    expect(screen.getByText('Copy to clipboard')).toBeInTheDocument()
    await userEvent.click(button)
    expect(writeText).toHaveBeenCalledWith('hello')
    expect(screen.getByText('Copied!')).toBeInTheDocument()
  })
})
