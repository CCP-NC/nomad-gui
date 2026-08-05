import {fireEvent, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import Page from './Page'

// Note that vitest hoists this mock to the top of the module, so every test in
// this file renders with `isScrolled === true`. jsdom simulates no layout, so
// actual scrolling cannot be tested.
vi.mock('../../hooks/useScroll', () => ({
  default: () => ({y: 1}),
}))

describe('Page component', () => {
  it.each([
    ['plain content', false],
    ['sidebar', true],
  ])('should render with %s', async (description, sidebar) => {
    const props = {
      ...(sidebar && {sidebar: <div>sidebar</div>}),
    }
    await renderWithRouter(<Page {...props}>content</Page>)

    expect(screen.getByText('content')).toBeInTheDocument()

    if (sidebar) {
      expect(screen.getByText('sidebar')).toBeInTheDocument()
    } else {
      expect(screen.queryByText('sidebar')).not.toBeInTheDocument()
    }
  })

  it('should render working scroll up button', async () => {
    await renderWithRouter(<Page>content</Page>)
    const button = screen.getByRole('button', {name: 'Scroll to top'})
    expect(button).toBeInTheDocument()
    const scrollContainer = screen.getByTestId('scroll-container')
    scrollContainer.scrollTop = 1
    fireEvent.click(button)
    expect(scrollContainer.scrollTop).toBe(0)
  })
})
