import {screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {useState} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {usePermissions} from '../../hooks/usePermissions'
import {Layout} from '../../models/layoutModels'
import {renderWithRouter} from '../../utils/test.helper'
import {EntryContextProps, entryContext} from './EntryContext'
import EntryViewMenu from './EntryViewMenu'
import useTechnicalViewToggle from './useTechnicalViewToggle'

vi.mock('../../hooks/usePermissions', () => ({
  usePermissions: vi.fn(() => ({canWrite: true})),
}))
vi.mock('../../components/userStorage/useUserStorage', () => ({
  useUserStorage: () => [undefined, vi.fn(), vi.fn(), false],
}))

const layouts = [
  {id: 'default', label: 'Default'},
  {id: 'alternate', label: 'Alternate'},
] as Layout[]

function Preview({showLayout = true}: {showLayout?: boolean}) {
  const [layout, setLayout] = useState(layouts[0])
  return (
    <entryContext.Provider
      value={
        {
          index: {parser_name: 'parsers/archive'},
          layout,
          matchingLayouts: layouts,
          preview: false,
          setLayout: (id) =>
            setLayout(layouts.find((layout) => layout.id === id)!),
        } as EntryContextProps
      }
    >
      <EntryViewMenu showLayout={showLayout} />
      <TechnicalState />
    </entryContext.Provider>
  )
}

function TechnicalState() {
  const {technicalView, onTechnicalViewToggle} = useTechnicalViewToggle()
  return (
    <button onClick={onTechnicalViewToggle}>
      Technical state: {String(technicalView)}
    </button>
  )
}

afterEach(() => {
  vi.mocked(usePermissions).mockReturnValue({canWrite: true} as never)
  window.history.replaceState({}, '', '/')
})

describe('EntryViewMenu', () => {
  it('keeps display toggles open, closes after layout selection, and restores focus', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<Preview />)
    const trigger = screen.getByRole('button', {name: 'View options'})
    await user.click(trigger)
    const menu = screen.getByRole('menu', {name: 'View options'})
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu')
    expect(
      within(menu).getByRole('menuitemradio', {name: 'Default'}),
    ).toHaveFocus()

    await user.keyboard('{ArrowDown}{Enter}')
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    )
    expect(trigger).toHaveFocus()

    await user.click(trigger)
    expect(screen.getByRole('menuitemradio', {name: 'Alternate'})).toBeChecked()

    // Arrow navigation skips the group headings and divider.
    await user.keyboard('{ArrowDown}')
    expect(
      screen.getByRole('menuitemcheckbox', {name: 'Technical view'}),
    ).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('menu')).toBeVisible()
    expect(
      screen.getByRole('menuitemcheckbox', {name: 'Technical view'}),
    ).toBeChecked()
    expect(
      screen.getByRole('menuitemcheckbox', {name: 'Technical view'}),
    ).toHaveFocus()
    expect(screen.getByText('Technical state: true')).toBeInTheDocument()

    const preview = screen.getByRole('menuitemcheckbox', {name: 'Preview'})
    await user.click(preview)
    expect(screen.getByRole('menu')).toBeVisible()
    expect(preview).toBeChecked()
    expect(preview).toHaveFocus()
    await user.keyboard(' ')
    expect(preview).not.toBeChecked()
    expect(screen.getByRole('menu')).toBeVisible()
    await user.keyboard('{Enter}')

    expect(
      screen.getByRole('menuitemcheckbox', {name: 'Preview'}),
    ).toBeChecked()
    expect(
      screen.getByRole('menuitemcheckbox', {name: 'Technical view'}),
    ).toBeChecked()
    await user.keyboard('{Escape}')
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    )
    expect(trigger).toHaveFocus()

    // Reset the shared preference before leaving this test.
    await user.click(
      screen.getByRole('button', {name: 'Technical state: true'}),
    )
  })

  it('omits layout selection on Archive and preview when the entry is read-only', async () => {
    vi.mocked(usePermissions).mockReturnValue({canWrite: false} as never)
    const user = userEvent.setup()
    await renderWithRouter(<Preview showLayout={false} />)
    await user.click(screen.getByRole('button', {name: 'View options'}))
    const menu = screen.getByRole('menu', {name: 'View options'})
    expect(within(menu).queryByRole('menuitemradio')).not.toBeInTheDocument()
    expect(
      within(menu).queryByRole('menuitemcheckbox', {name: 'Preview'}),
    ).not.toBeInTheDocument()
    expect(
      within(menu).getByRole('menuitemcheckbox', {name: 'Technical view'}),
    ).toBeInTheDocument()
  })

  it('renders indicator dots for technical view and preview', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<Preview />)

    const techDot = screen.getByTestId('technical-view-dot')
    const prevDot = screen.getByTestId('preview-dot')
    expect(techDot).toBeInTheDocument()
    expect(prevDot).toBeInTheDocument()

    // Initially neither is active (opacity < 1)
    expect(techDot).toHaveStyle({opacity: '0.35'})
    expect(prevDot).toHaveStyle({opacity: '0.35'})

    // Toggle Technical view
    await user.click(screen.getByRole('button', {name: /View options/i}))
    const menu = screen.getByRole('menu', {name: 'View options'})
    await user.click(
      within(menu).getByRole('menuitemcheckbox', {name: 'Technical view'}),
    )
    expect(menu).toBeVisible()

    // Technical view dot is now active with opacity 1
    expect(techDot).toHaveStyle({opacity: '1'})

    await user.click(screen.getByRole('menuitemcheckbox', {name: 'Preview'}))
    expect(menu).toBeVisible()
    expect(prevDot).toHaveStyle({opacity: '1'})

    await user.keyboard('{Escape}')
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    )

    await user.click(
      screen.getByRole('button', {name: 'Technical state: true'}),
    )
  })
})
