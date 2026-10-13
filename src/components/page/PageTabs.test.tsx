import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import PageTabs, {PageTab} from './PageTabs'

describe('PageTabs component', () => {
  it('should render tab labels', async () => {
    await renderWithRouter(
      <PageTabs>
        <PageTab href='/overview' label='Overview' />
        <PageTab href='/details' label='Details' />
        <PageTab href='/settings' label='Settings' />
      </PageTabs>,
    )

    expect(screen.getByText('Overview')).toBeInTheDocument()
    expect(screen.getByText('Details')).toBeInTheDocument()
    expect(screen.getByText('Settings')).toBeInTheDocument()
  })

  it('should render tabs with navigation role', async () => {
    await renderWithRouter(
      <PageTabs>
        <PageTab href='/overview' label='Overview' />
        <PageTab href='/details' label='Details' />
      </PageTabs>,
    )

    expect(screen.getByRole('navigation')).toBeInTheDocument()
  })

  it('should render tabs as links', async () => {
    await renderWithRouter(
      <PageTabs>
        <PageTab href='/test-path' label='Test Tab' />
      </PageTabs>,
    )

    // Tabs render as anchor elements with role="tab"
    const tab = screen.getByRole('tab', {name: /Test Tab/i})
    expect(tab).toBeInTheDocument()
    expect(tab).toHaveAttribute('href', '/test-path')
  })

  it('should render tabs with icons', async () => {
    await renderWithRouter(
      <PageTabs>
        <PageTab
          href='/overview'
          label='Overview'
          icon={<span data-testid='tab-icon'>Icon</span>}
        />
      </PageTabs>,
    )

    expect(screen.getByTestId('tab-icon')).toBeInTheDocument()
  })

  it('should support different icon positions', async () => {
    await renderWithRouter(
      <PageTabs>
        <PageTab
          href='/start'
          label='Start Icon'
          icon={<span data-testid='start-icon'>S</span>}
          iconPosition='start'
        />
        <PageTab
          href='/end'
          label='End Icon'
          icon={<span data-testid='end-icon'>E</span>}
          iconPosition='end'
        />
      </PageTabs>,
    )

    expect(screen.getByTestId('start-icon')).toBeInTheDocument()
    expect(screen.getByTestId('end-icon')).toBeInTheDocument()
  })

  it('should render with fullWidth variant', async () => {
    await renderWithRouter(
      <PageTabs variant='fullWidth'>
        <PageTab href='/tab1' label='Tab 1' />
        <PageTab href='/tab2' label='Tab 2' />
      </PageTabs>,
    )

    expect(screen.getByText('Tab 1')).toBeInTheDocument()
    expect(screen.getByText('Tab 2')).toBeInTheDocument()
  })

  it('should render a tablist', async () => {
    await renderWithRouter(
      <PageTabs>
        <PageTab href='/tab1' label='Tab 1' />
        <PageTab href='/tab2' label='Tab 2' />
      </PageTabs>,
    )

    expect(screen.getByRole('tablist')).toBeInTheDocument()
  })

  it('should render multiple tabs', async () => {
    await renderWithRouter(
      <PageTabs>
        <PageTab href='/home' label='Home' />
        <PageTab href='/about' label='About' />
        <PageTab href='/contact' label='Contact' />
        <PageTab href='/help' label='Help' />
      </PageTabs>,
    )

    const tabs = screen.getAllByRole('tab')
    expect(tabs).toHaveLength(4)
  })

  it('lets keyboard users Tab between route destinations', async () => {
    const user = userEvent.setup()
    await renderWithRouter(
      <PageTabs>
        <PageTab href='/overview' label='Overview' />
        <PageTab href='/settings' label='Settings' />
      </PageTabs>,
    )

    const overview = screen.getByRole('tab', {name: 'Overview'})
    const settings = screen.getByRole('tab', {name: 'Settings'})
    overview.focus()
    await user.tab()
    expect(settings).toHaveFocus()

    overview.focus()
    await user.keyboard('{ArrowRight}')
    expect(settings).toHaveFocus()
  })
})

describe('PageTab component', () => {
  it('should render with default icon position', async () => {
    await renderWithRouter(
      <PageTabs>
        <PageTab
          href='/test'
          label='Test'
          icon={<span data-testid='icon'>I</span>}
        />
      </PageTabs>,
    )

    // Default icon position is 'start'
    expect(screen.getByTestId('icon')).toBeInTheDocument()
    expect(screen.getByText('Test')).toBeInTheDocument()
  })

  it('should pass additional props to Tab', async () => {
    await renderWithRouter(
      <PageTabs>
        <PageTab href='/test' label='Test Tab' disabled />
      </PageTabs>,
    )

    const tab = screen.getByRole('tab', {name: /Test Tab/i})
    expect(tab).toHaveAttribute('aria-disabled', 'true')
  })
})
