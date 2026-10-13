import {ThemeProvider, createTheme} from '@mui/material/styles'
import {ThemeProvider as LegacyThemeProvider} from '@mui/styles'
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import SearchBar from './SearchBar'

const theme = createTheme()

const mocks = vi.hoisted(() => {
  const historySuggestion = {
    input: 'graphene band gap',
    type: 'free_text',
    history: true,
    description: undefined,
    key: 'graphene band gap-free_text',
  }
  // A history suggestion whose target is a "multiple"-valued quantity (e.g.
  // a custom schema quantity that accepts several values). parseQuery
  // returns a Set for such quantities, even for a single value - unlike
  // the free_text suggestion above, whose target is scalar.
  const multiValueSuggestion = {
    input: 'my_multi_field = value1',
    type: 'equality',
    history: true,
    description: undefined,
    key: 'my_multi_field = value1-equality',
  }
  return {
    historySuggestion,
    multiValueSuggestion,
    // The suggestions shown in the dropdown. Defaults to just the free-text
    // one; tests override this to exercise other suggestion types.
    currentSuggestions: [historySuggestion] as unknown[],
    updateFilter: vi.fn(),
    parseQuery: vi.fn(async (target: string, value: unknown) => {
      if (target === 'my_multi_field') {
        return {value: new Set([value]), definition: {multiple: true}}
      }
      return {value: 'graphene band gap', definition: {}}
    }),
    pushSuggestion: vi.fn(),
    removeSuggestion: vi.fn(),
    setPagination: vi.fn(),
    // A query sent here for editing from elsewhere (e.g. an active-filter
    // badge). Set before rendering to simulate it already being pending on
    // mount, since useEffect runs on mount regardless.
    editQuery: undefined as string | undefined,
    setEditQuery: vi.fn(),
  }
})

beforeEach(() => {
  mocks.editQuery = undefined
  mocks.currentSuggestions = [mocks.historySuggestion]
})

// SearchBar only needs a handful of hooks off of the search context. Mocking
// it wholesale keeps this a focused unit test of SearchBar's own logic,
// without needing to stand up the real SearchContext provider stack
// (QueryClientProvider, jotai Provider, UnitProvider, API mocking, etc).
vi.mock('./SearchContext', () => ({
  useSearchContext: () => ({
    useUpdateFilter: () => mocks.updateFilter,
    useParseQuery: () => mocks.parseQuery,
    useSearchSuggestions: () => mocks.currentSuggestions,
    usePushSearchSuggestion: () => mocks.pushSuggestion,
    useRemoveSearchSuggestion: () => mocks.removeSuggestion,
    useSetPagination: () => mocks.setPagination,
    useEditQuery: () => mocks.editQuery,
    useSetEditQuery: () => mocks.setEditQuery,
    searchSyntaxes: undefined,
    id: 'entries',
  }),
}))

// Avoid the real metainfo-suggestion API call that useSuggestions triggers.
vi.mock('../../legacy/hooks', async (importOriginal) => {
  const actual = await importOriginal<object>()
  return {
    ...actual,
    useSuggestions: () => [[], false],
  }
})

async function openSuggestions() {
  const user = userEvent.setup()
  render(
    <ThemeProvider theme={theme}>
      <LegacyThemeProvider theme={theme}>
        <SearchBar />
      </LegacyThemeProvider>
    </ThemeProvider>,
  )
  const input = screen.getByRole('combobox', {name: 'Search entries'})
  await user.click(input)
  await screen.findByRole('listbox')
  return {user, input}
}

// The edit/delete actions are only visible on row hover (CSS
// `visibility: hidden` until `:hover`, verified manually in a real browser).
// jsdom never evaluates `:hover` from synthetic pointer events, so the
// button itself stays CSS-invisible in tests, which zeroes out its computed
// accessible name independently of getByRole's `hidden` option (that option
// only bypasses role-tree filtering, not name computation). Locate the
// button via its icon's MUI-generated testid instead, which sidesteps the
// visibility-dependent accessible name entirely.
const getActionButton = (iconTestId: string) => {
  const icon = document.querySelector(`[data-testid="${iconTestId}"]`)
  if (!icon) throw new Error(`No icon with test id "${iconTestId}" found`)
  const button = icon.closest('button')
  if (!button) throw new Error(`Icon "${iconTestId}" is not inside a button`)
  return button
}

describe('SearchBar search history suggestions', () => {
  it('renders edit and delete actions for a history suggestion', async () => {
    await openSuggestions()

    expect(getActionButton('EditIcon')).toBeInTheDocument()
    expect(getActionButton('ClearIcon')).toBeInTheDocument()
  })

  it('fills the input and closes the dropdown without applying the query when editing', async () => {
    const {user, input} = await openSuggestions()

    await user.click(getActionButton('EditIcon'))

    expect(input).toHaveValue(mocks.historySuggestion.input)

    await waitFor(() =>
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument(),
    )
    expect(document.activeElement).toBe(input)
    // The removal is a functional update (see the race-condition note on
    // handleEdit), so updateFilter is always called - the update function
    // itself is what decides whether to actually change anything. With
    // nothing active for this target, applying it is a no-op.
    await waitFor(() =>
      expect(mocks.updateFilter).toHaveBeenCalledWith([
        'text_search_contents',
        expect.any(Function),
      ]),
    )
    const [, updater] = mocks.updateFilter.mock.calls[0][0] as [
      string,
      (old: unknown) => unknown,
    ]
    expect(updater(undefined)).toBeUndefined()
    expect(mocks.pushSuggestion).not.toHaveBeenCalled()
  })

  it('removes the query from active filters when editing an already-active history suggestion', async () => {
    const {user, input} = await openSuggestions()

    await user.click(getActionButton('EditIcon'))

    expect(input).toHaveValue(mocks.historySuggestion.input)
    await waitFor(() =>
      expect(mocks.updateFilter).toHaveBeenCalledWith([
        'text_search_contents',
        expect.any(Function),
      ]),
    )
    const [, updater] = mocks.updateFilter.mock.calls[0][0] as [
      string,
      (old: unknown) => unknown,
    ]
    // Simulates the suggestion's exact text being the currently active
    // value at the moment the update is applied.
    expect(updater(mocks.historySuggestion.input)).toBeUndefined()
  })

  it('removes the query from active filters when editing an already-active multi-valued equality suggestion', async () => {
    mocks.currentSuggestions = [mocks.multiValueSuggestion]
    const {user, input} = await openSuggestions()

    await user.click(getActionButton('EditIcon'))

    expect(input).toHaveValue(mocks.multiValueSuggestion.input)
    await waitFor(() =>
      expect(mocks.updateFilter).toHaveBeenCalledWith([
        'my_multi_field',
        expect.any(Function),
      ]),
    )
    const [, updater] = mocks.updateFilter.mock.calls[0][0] as [
      string,
      (old: unknown) => unknown,
    ]
    const newValue = updater(new Set(['value1'])) as Set<unknown>
    expect([...newValue]).toEqual([])
  })

  it('leaves active filters untouched when a different value is active for the same target', async () => {
    const {user, input} = await openSuggestions()

    await user.click(getActionButton('EditIcon'))

    await waitFor(() => expect(mocks.parseQuery).toHaveBeenCalled())
    expect(input).toHaveValue(mocks.historySuggestion.input)
    await waitFor(() =>
      expect(mocks.updateFilter).toHaveBeenCalledWith([
        'text_search_contents',
        expect.any(Function),
      ]),
    )
    const [, updater] = mocks.updateFilter.mock.calls[0][0] as [
      string,
      (old: unknown) => unknown,
    ]
    expect(updater('something else entirely')).toBe('something else entirely')
  })

  it('removes the suggestion from history when the delete action is clicked', async () => {
    const {user} = await openSuggestions()

    await user.click(getActionButton('ClearIcon'))

    expect(mocks.removeSuggestion).toHaveBeenCalledWith(
      mocks.historySuggestion.key,
    )
  })

  it('applies the query and clears the input when the suggestion row itself is clicked', async () => {
    const {user, input} = await openSuggestions()

    await user.click(screen.getByText(mocks.historySuggestion.input))

    await waitFor(() =>
      expect(mocks.updateFilter).toHaveBeenCalledWith([
        'text_search_contents',
        expect.any(Function),
      ]),
    )
    expect(mocks.pushSuggestion).toHaveBeenCalledWith(
      expect.objectContaining({
        input: mocks.historySuggestion.input,
        type: mocks.historySuggestion.type,
      }),
    )
    expect(input).toHaveValue('')
  })
})

describe('SearchBar external edit requests', () => {
  it('loads a query sent from elsewhere (e.g. an active-filter chip) into the input and focuses it', async () => {
    mocks.editQuery = 'elements = Fe'
    render(
      <ThemeProvider theme={theme}>
        <LegacyThemeProvider theme={theme}>
          <SearchBar />
        </LegacyThemeProvider>
      </ThemeProvider>,
    )
    const input = screen.getByRole('combobox', {name: 'Search entries'})

    await waitFor(() => expect(input).toHaveValue('elements = Fe'))
    expect(document.activeElement).toBe(input)
    expect(mocks.setEditQuery).toHaveBeenCalledWith(undefined)
  })

  it('supports custom aria-label for accessibility', () => {
    render(
      <ThemeProvider theme={theme}>
        <LegacyThemeProvider theme={theme}>
          <SearchBar aria-label='Search custom entries' />
        </LegacyThemeProvider>
      </ThemeProvider>,
    )
    const input = screen.getByRole('combobox')
    expect(input).toHaveAccessibleName('Search custom entries')
  })
})
