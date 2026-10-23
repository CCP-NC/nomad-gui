import {useMediaQuery} from '@mui/material'
import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import PageTabs, {PageTab} from './PageTabs'

vi.mock('@mui/material', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mui/material')>()
  return {
    ...actual,
    useMediaQuery: vi.fn(),
  }
})

afterEach(() => {
  vi.clearAllMocks()
})

describe('PageTabs on mobile viewport', () => {
  it('renders a select dropdown instead of horizontal tabs on mobile', async () => {
    vi.mocked(useMediaQuery).mockReturnValue(true)
    const user = userEvent.setup()

    await renderWithRouter(
      <PageTabs>
        <PageTab href='/' label='Overview' />
        <PageTab href='/archive' label='Archive' />
        <PageTab href='/logs' label='Logs' />
      </PageTabs>,
    )

    // The horizontal tablist is replaced with mobile navigation dropdown
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    const trigger = screen.getByRole('button', {name: /Current tab: Overview/i})
    expect(trigger).toBeInTheDocument()
    expect(screen.getByText('Overview')).toBeInTheDocument()

    // Clicking trigger opens the menu
    await user.click(trigger)
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', {name: 'Overview'})).toBeInTheDocument()
    expect(screen.getByRole('menuitem', {name: 'Archive'})).toBeInTheDocument()
    expect(screen.getByRole('menuitem', {name: 'Logs'})).toBeInTheDocument()
  })

  it('allows opting out of mobile dropdown with disableMobileSelect', async () => {
    vi.mocked(useMediaQuery).mockReturnValue(true)

    await renderWithRouter(
      <PageTabs disableMobileSelect>
        <PageTab href='/' label='Overview' />
        <PageTab href='/archive' label='Archive' />
      </PageTabs>,
    )

    expect(screen.getByRole('tablist')).toBeInTheDocument()
  })

  it('keeps disabled tabs unavailable and skips them during keyboard navigation', async () => {
    vi.mocked(useMediaQuery).mockReturnValue(true)
    const user = userEvent.setup()
    await renderWithRouter(
      <PageTabs>
        <PageTab href='/' label='Overview' />
        <PageTab href='/archive' label='Archive' disabled />
        <PageTab href='/logs' label='Logs' />
      </PageTabs>,
    )

    await user.click(
      screen.getByRole('button', {name: 'Current tab: Overview'}),
    )
    const disabledTab = screen.getByRole('menuitem', {name: 'Archive'})
    expect(disabledTab).toHaveAttribute('aria-disabled', 'true')
    expect(disabledTab).toHaveAttribute('tabindex', '-1')
    expect(screen.getByRole('menuitem', {name: 'Overview'})).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', {name: 'Logs'})).toHaveFocus()
  })
})
