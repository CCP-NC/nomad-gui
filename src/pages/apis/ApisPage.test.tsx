import {screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import ApisPage from './ApisPage'

const useApiEntryPointsMock = vi.fn()

vi.mock('../../hooks/useApiEntryPoints', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useApiEntryPoints')>()),
  useApiEntryPoints: (...args: unknown[]) => useApiEntryPointsMock(...args),
}))

const testApis = {
  'alpha-api': {
    id: 'alpha-api',
    id_url_safe: 'alpha',
    entry_point_type: 'api',
    name: 'Alpha API',
    description: 'The first test API',
    prefix: 'api/alpha',
  },
  'beta-api': {
    id: 'beta-api',
    id_url_safe: 'beta',
    entry_point_type: 'api',
    name: 'Beta API',
    description: 'The second test API',
    prefix: 'api/beta',
  },
}

describe('ApisPage', () => {
  beforeAll(() => {
    window.history.replaceState(null, '', '/apis')
  })
  beforeEach(() => {
    useApiEntryPointsMock.mockReturnValue(testApis)
  })
  afterEach(() => {
    vi.clearAllMocks()
    window.localStorage.clear()
  })

  it('renders APIs as a list', async () => {
    await renderWithRouter(<ApisPage />)
    screen.getByText('APIs')
    const apiList = screen.getByText('Alpha API').closest('ul') as HTMLElement
    const listItems = within(apiList).getAllByRole('listitem')
    expect(listItems).toHaveLength(2)
    // APIs are sorted by name in reverse alphabetical order.
    expect(listItems[0]).toHaveTextContent('Beta API')
    expect(listItems[1]).toHaveTextContent('Alpha API')
    // There is no grid/list toggle.
    expect(
      screen.queryByRole('button', {name: 'Grid view'}),
    ).not.toBeInTheDocument()
  }, 35000)

  it('filters APIs with the search bar', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<ApisPage />)

    const search = screen.getByPlaceholderText('Search')
    await user.type(search, 'alpha')
    expect(screen.queryByText('Beta API')).not.toBeInTheDocument()
    screen.getByText('Alpha API')

    await user.clear(search)
    screen.getByText('Beta API')

    await user.type(search, 'does-not-match')
    await screen.findByText('No results found')
  }, 35000)

  it('pins/unpins correctly', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<ApisPage />)

    screen.getByText('No pinned APIs')
    expect(screen.getAllByText('Alpha API')).toHaveLength(1)

    // APIs are sorted in reverse alphabetical order, so the second pin
    // button belongs to 'Alpha API'.
    const pinButtons = screen.getAllByRole('button', {name: 'Pin API'})
    expect(pinButtons).toHaveLength(2)
    await user.click(pinButtons[1])
    await waitFor(() => {
      expect(screen.queryByText('No pinned APIs')).not.toBeInTheDocument()
    })
    expect(screen.getAllByText('Alpha API')).toHaveLength(2)

    await user.click(pinButtons[1])
    await screen.findByText('No pinned APIs')
    expect(screen.getAllByText('Alpha API')).toHaveLength(1)
  }, 35000)
})
