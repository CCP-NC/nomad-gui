import {screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {createMatchMedia, renderWithRouter} from '../../utils/test.helper'
import EntryFileActions from './EntryFileActions'

const filePath = '/projects/upload-id/files/subfolder/sample.archive.json'

afterEach(() => vi.unstubAllGlobals())

describe('EntryFileActions', () => {
  it('puts Go to file in a keyboard-accessible menu on mobile', async () => {
    vi.stubGlobal('matchMedia', createMatchMedia(390))
    const user = userEvent.setup()
    await renderWithRouter(<EntryFileActions to={filePath} />)

    expect(screen.queryByText('Go to file')).not.toBeInTheDocument()
    const trigger = screen.getByRole('button', {name: 'Entry actions'})
    expect(trigger).toHaveAttribute('tabindex', '0')
    trigger.focus()
    await user.keyboard('{Enter}')

    const menu = screen.getByRole('menu', {name: 'Entry actions'})
    const goToFile = within(menu).getByRole('menuitem', {name: 'Go to file'})
    expect(goToFile).toHaveAttribute('href', filePath)
    expect(goToFile).toHaveFocus()

    await user.keyboard('{Escape}')
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    )
    expect(trigger).toHaveFocus()
  })

  it('keeps the direct Go to file button on desktop', async () => {
    vi.stubGlobal('matchMedia', createMatchMedia(1920))
    await renderWithRouter(<EntryFileActions to={filePath} />)

    expect(screen.getByRole('link', {name: 'Go to file'})).toHaveAttribute(
      'href',
      filePath,
    )
    expect(
      screen.queryByRole('button', {name: 'Entry actions'}),
    ).not.toBeInTheDocument()
  })
})
