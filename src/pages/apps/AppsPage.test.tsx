import {screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import AppsPage from './AppsPage'

const useSuspenseQueryMock = vi.fn()

vi.mock('@tanstack/react-query', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-query')>()),
  useSuspenseQuery: (...args: unknown[]) => useSuspenseQueryMock(...args),
}))

vi.mock('../../api/useApi', () => ({
  default: () => ({}),
}))

const testApps = {
  'test-app': {
    id: 'test-app',
    path: 'test',
    category: 'Theory',
    label: 'Test App',
    description: 'A test app',
  },
  'other-app': {
    id: 'other-app',
    path: 'other',
    category: 'Experiment',
    label: 'Other App',
    description: 'Another app',
  },
}

describe('AppsPage', () => {
  beforeAll(() => {
    window.history.replaceState(null, '', '/apps')
  })
  beforeEach(() => {
    useSuspenseQueryMock.mockReturnValue({data: testApps, error: undefined})
  })
  afterEach(() => {
    vi.clearAllMocks()
    window.localStorage.clear()
  })

  it('renders apps in grid view by default', async () => {
    await renderWithRouter(<AppsPage />)
    screen.getByText('Apps')
    screen.getByText('Test App')
    screen.getByText('Other App')
    expect(screen.getByRole('button', {name: 'Grid view'})).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  }, 35000)

  it('filters apps with the search bar', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<AppsPage />)

    const search = screen.getByPlaceholderText('Search')
    await user.type(search, 'other')
    expect(screen.queryByText('Test App')).not.toBeInTheDocument()
    screen.getByText('Other App')

    await user.clear(search)
    screen.getByText('Test App')

    await user.type(search, 'does-not-match')
    await screen.findByText('No results found')
  }, 35000)

  it('filters apps with the category chips', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<AppsPage />)

    // One chip per distinct category, sorted alphabetically. No filter is
    // selected by default, so all apps are shown.
    const chips = screen.getAllByRole('button', {
      name: /^(Experiment|Theory)$/,
    })
    expect(chips.map((chip) => chip.textContent)).toEqual([
      'Experiment',
      'Theory',
    ])
    screen.getByText('Test App')
    screen.getByText('Other App')

    await user.click(screen.getByRole('button', {name: 'Theory'}))
    expect(screen.queryByText('Other App')).not.toBeInTheDocument()
    screen.getByText('Test App')

    await user.click(screen.getByRole('button', {name: 'Experiment'}))
    expect(screen.queryByText('Test App')).not.toBeInTheDocument()
    screen.getByText('Other App')

    // The search is applied within the selected category.
    await user.type(screen.getByPlaceholderText('Search'), 'test')
    await screen.findByText('No results found')
    await user.clear(screen.getByPlaceholderText('Search'))

    // Clicking the selected chip again clears the filter.
    await user.click(screen.getByRole('button', {name: 'Experiment'}))
    screen.getByText('Test App')
    screen.getByText('Other App')
  }, 35000)

  it('switches between grid and list view', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<AppsPage />)

    // Grid view renders cards without links.
    expect(
      screen.queryByRole('link', {name: /Test App/}),
    ).not.toBeInTheDocument()

    // Switch to list view
    await user.click(screen.getByRole('button', {name: 'List view'}))
    // Scope to the ListView list; pinned/recent sections render their own
    // rows. Each app row exposes a single link to the app.
    const appList = screen
      .getByRole('link', {name: /Test App/})
      .closest('ul') as HTMLElement
    const appLinks = within(appList).getAllByRole('listitem')
    expect(appLinks).toHaveLength(2)
    // Apps are sorted by category: Experiment before Theory.
    expect(appLinks[0]).toHaveTextContent('Other App')
    expect(appLinks[1]).toHaveTextContent('Test App')

    await user.click(screen.getByRole('button', {name: 'Grid view'}))
    expect(
      screen.queryByRole('link', {name: /Test App/}),
    ).not.toBeInTheDocument()
  }, 35000)

  it('pins/unpins correctly', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<AppsPage />)

    screen.getByText('No pinned apps')
    expect(screen.getAllByText('Test App')).toHaveLength(1)

    // Apps are sorted by category (Experiment before Theory), so the
    // second pin button belongs to 'Test App'.
    const pinButtons = screen.getAllByRole('button', {name: 'Pin app'})
    expect(pinButtons).toHaveLength(2)
    await user.click(pinButtons[1])
    await waitFor(() => {
      expect(screen.queryByText('No pinned apps')).not.toBeInTheDocument()
    })
    expect(screen.getAllByText('Test App')).toHaveLength(2)

    await user.click(pinButtons[1])
    await screen.findByText('No pinned apps')
    expect(screen.getAllByText('Test App')).toHaveLength(1)
  }, 35000)

  it('renders error correctly', async () => {
    useSuspenseQueryMock.mockReturnValue({
      data: undefined,
      error: {message: 'Test Error'},
    })
    await renderWithRouter(<AppsPage />)
    screen.getByText('Apps')
    screen.getByText('Test Error')
  }, 35000)
})
