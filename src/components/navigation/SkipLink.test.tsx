import {render, screen, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it} from 'vitest'

import {SkipLink, SkipLinks} from './SkipLink'

describe('SkipLink', () => {
  it('renders with default targetId and label', () => {
    render(<SkipLink />)

    const link = screen.getByRole('link', {name: 'Skip to main content'})
    expect(link).toHaveAttribute('href', '#main-content')
  })

  it('renders with custom targetId and children', () => {
    render(
      <SkipLink targetId='entry-content'>Skip to entry content</SkipLink>,
    )

    const link = screen.getByRole('link', {name: 'Skip to entry content'})
    expect(link).toHaveAttribute('href', '#entry-content')
  })

  it('moves focus to the target element on click', async () => {
    const user = userEvent.setup()

    render(
      <div>
        <SkipLink targetId='test-target' />
        <div id='test-target' tabIndex={-1}>
          Target Content
        </div>
      </div>,
    )

    const link = screen.getByRole('link', {name: 'Skip to main content'})
    const target = screen.getByText('Target Content')

    expect(target).not.toHaveFocus()
    await user.click(link)
    expect(target).toHaveFocus()
  })

  it('moves focus to the target element on Enter key press', async () => {
    const user = userEvent.setup()

    render(
      <div>
        <SkipLink targetId='test-target' />
        <div id='test-target' tabIndex={-1}>
          Target Content
        </div>
      </div>,
    )

    const target = screen.getByText('Target Content')
    await user.tab()
    expect(
      screen.getByRole('link', {name: 'Skip to main content'}),
    ).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(target).toHaveFocus()
  })

  it('moves focus to the target element on Space key press', async () => {
    const user = userEvent.setup()

    render(
      <div>
        <SkipLink targetId='test-target' />
        <div id='test-target' tabIndex={-1}>
          Target Content
        </div>
      </div>,
    )

    const target = screen.getByText('Target Content')
    await user.tab()
    expect(
      screen.getByRole('link', {name: 'Skip to main content'}),
    ).toHaveFocus()

    await user.keyboard(' ')
    expect(target).toHaveFocus()
  })
})

describe('SkipLinks', () => {
  it('renders multiple skip links within a navigation region', async () => {
    const user = userEvent.setup()

    render(
      <div>
        <SkipLinks>
          <SkipLink targetId='main-content'>Skip to main content</SkipLink>
          <SkipLink targetId='entry-content'>Skip to entry content</SkipLink>
        </SkipLinks>
        <div id='main-content' tabIndex={-1}>
          Main Content
        </div>
        <div id='entry-content' tabIndex={-1}>
          Entry Content
        </div>
      </div>,
    )

    const nav = screen.getByRole('navigation', {name: 'Skip links'})
    const mainLink = within(nav).getByRole('link', {
      name: 'Skip to main content',
    })
    const entryLink = within(nav).getByRole('link', {
      name: 'Skip to entry content',
    })

    // Test tabbing through the SkipLinks bar
    await user.tab()
    expect(mainLink).toHaveFocus()

    await user.tab()
    expect(entryLink).toHaveFocus()

    // Activating second link focuses entry content
    await user.keyboard('{Enter}')
    expect(screen.getByText('Entry Content')).toHaveFocus()
  })
})
