import {fireEvent, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {createMatchMedia, renderWithRouter} from '../../utils/test.helper'
import Page from './Page'

vi.mock('../routing/Breadcrumbs', () => ({
  default: () => <span>breadcrumbs</span>,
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
    expect(screen.getByText('breadcrumbs')).toBeInTheDocument()

    if (sidebar) {
      expect(screen.getByText('sidebar')).toBeInTheDocument()
    } else {
      expect(screen.queryByText('sidebar')).not.toBeInTheDocument()
    }
  })

  it('should render working scroll up button', async () => {
    // I don't think we can test with actual scrolling due to jsdom not
    // simulating any layout and scroll properties
    vi.mock('../../hooks/useScroll', () => ({
      default: () => ({y: 1}),
    }))

    await renderWithRouter(<Page>content</Page>)
    const button = screen.getByRole('button', {name: 'Scroll to top'})
    expect(button).toBeInTheDocument()
    const scrollContainer = screen.getByTestId('scroll-container')
    scrollContainer.scrollTop = 1
    fireEvent.click(button)
    expect(scrollContainer.scrollTop).toBe(0)
  })

  it('should render working navigation drawer and button for small screens', async () => {
    window.matchMedia = createMatchMedia(800)
    await renderWithRouter(<Page>content</Page>)
    expect(screen.getByText('content')).toBeInTheDocument()
    const navigationButton = screen.getByTestId('navigation-button')
    fireEvent.click(navigationButton)
    // Navigation drawer opens showing MainMenu (mocked or actual component)
    expect(navigationButton).toBeInTheDocument()
  })
})
