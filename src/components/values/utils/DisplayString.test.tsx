import {fireEvent, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {render} from '../../../utils/test.helper'
import DisplayString from './DisplayString'

describe('DisplayString', () => {
  it('masks the text with text-security when type="password"', () => {
    render(<DisplayString type='password'>secret</DisplayString>)
    const text = screen.getByText('secret')
    expect(text).toHaveStyle({WebkitTextSecurity: 'disc'})
  })

  it('does not mask the text when type is undefined', () => {
    render(<DisplayString>secret</DisplayString>)
    const text = screen.getByText('secret')
    expect(text).not.toHaveStyle({WebkitTextSecurity: 'disc'})
  })

  // The tooltip is portaled out of the page. Pages rendered through
  // KeepAliveOutlet stay mounted but frozen when navigating away, and neither
  // React nor the frozen tooltip can then remove that portal, so a tooltip
  // that is still open when a click navigates gets stranded on the next page.
  // Closing on the press keeps that from happening.
  it('removes the tooltip as soon as the text is pressed', async () => {
    render(<DisplayString tooltip='full text'>text</DisplayString>)
    const text = screen.getByText('text')

    await userEvent.hover(text)
    expect(await screen.findByRole('tooltip')).toHaveTextContent('full text')

    // Gone right away, not after an exit transition: the click navigates, and
    // a transition still running by then would outlive the page.
    fireEvent.pointerDown(text)
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('does not open the tooltip when the text is pressed before it appears', async () => {
    render(<DisplayString tooltip='full text'>text</DisplayString>)
    const text = screen.getByText('text')

    // Hover and click within the tooltip's enter delay, then wait past it:
    // the pending timer must not open the tooltip after the press.
    await userEvent.hover(text)
    await userEvent.click(text)
    await new Promise((resolve) => setTimeout(resolve, 250))

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('opens the tooltip again when hovering after a press', async () => {
    render(<DisplayString tooltip='full text'>text</DisplayString>)
    const text = screen.getByText('text')

    await userEvent.hover(text)
    await userEvent.click(text)
    await userEvent.unhover(text)

    await userEvent.hover(text)
    expect(await screen.findByRole('tooltip')).toHaveTextContent('full text')
  })
})
