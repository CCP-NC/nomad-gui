import {screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import DashboardsPage from './DashboardsPage'

const useDashboardsMock = vi.fn()
const showErrorMock = vi.fn()

vi.mock('../../hooks/useDashboards', () => ({
  useDashboards: (...args: unknown[]) => useDashboardsMock(...args),
}))

vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showError: showErrorMock}),
}))

const testDashboards = [
  {
    id: 'external-dash',
    id_url_safe: 'external-dash',
    name: 'External Dash',
    description: 'A dashboard hosted elsewhere',
    external_url: 'https://example.com/dash',
    launch_modes: ['tab'],
    url: '/external-dash',
  },
  {
    id: 'internal-dash',
    id_url_safe: 'internal-dash',
    name: 'Internal Dash',
    description: 'A dashboard served by this instance',
    launch_modes: ['embedded', 'tab'],
    url: '/internal-dash',
  },
]

describe('DashboardsPage', () => {
  beforeAll(() => {
    window.history.replaceState(null, '', '/dashboards')
  })
  beforeEach(() => {
    useDashboardsMock.mockReturnValue({
      data: testDashboards,
      isLoading: false,
      error: undefined,
    })
  })
  afterEach(() => {
    vi.clearAllMocks()
    window.localStorage.clear()
  })

  it('renders dashboards in grid view by default', async () => {
    await renderWithRouter(<DashboardsPage />)
    screen.getByText('Dashboards')
    screen.getByText('External Dash')
    screen.getByText('Internal Dash')
    expect(screen.getByRole('button', {name: 'Grid view'})).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  }, 35000)

  it('filters dashboards with the search bar', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<DashboardsPage />)

    const search = screen.getByPlaceholderText('Search')
    await user.type(search, 'external')
    expect(screen.queryByText('Internal Dash')).not.toBeInTheDocument()
    screen.getByText('External Dash')

    await user.clear(search)
    screen.getByText('Internal Dash')

    await user.type(search, 'does-not-match')
    await screen.findByText('No results found')
  }, 35000)

  it('switches between grid and list view', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<DashboardsPage />)

    // Grid view renders cards, not list items.
    expect(screen.getByText('Internal Dash').closest('li')).toBeNull()

    await user.click(screen.getByRole('button', {name: 'List view'}))
    const appList = screen
      .getByText('Internal Dash')
      .closest('ul') as HTMLElement
    const listItems = within(appList).getAllByRole('listitem')
    expect(listItems).toHaveLength(2)
    // Dashboards are sorted alphabetically by name.
    expect(listItems[0]).toHaveTextContent('External Dash')
    expect(listItems[1]).toHaveTextContent('Internal Dash')

    await user.click(screen.getByRole('button', {name: 'Grid view'}))
    expect(screen.getByText('Internal Dash').closest('li')).toBeNull()
  }, 35000)

  it('pins/unpins correctly', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<DashboardsPage />)

    screen.getByText('No pinned Dashboards')
    expect(screen.getAllByText('Internal Dash')).toHaveLength(1)

    // Dashboards are sorted alphabetically, so the second pin button
    // belongs to 'Internal Dash'.
    const pinButtons = screen.getAllByRole('button', {name: 'Pin dashboard'})
    expect(pinButtons).toHaveLength(2)
    await user.click(pinButtons[1])
    await waitFor(() => {
      expect(screen.queryByText('No pinned Dashboards')).not.toBeInTheDocument()
    })
    expect(screen.getAllByText('Internal Dash')).toHaveLength(2)

    await user.click(pinButtons[1])
    await screen.findByText('No pinned Dashboards')
    expect(screen.getAllByText('Internal Dash')).toHaveLength(1)
  }, 35000)

  it('shows an error via the snackbar', async () => {
    useDashboardsMock.mockReturnValue({
      data: [],
      isLoading: false,
      error: 'Error',
    })
    await renderWithRouter(<DashboardsPage />)
    screen.getByText('Dashboards')
    expect(showErrorMock).toHaveBeenCalledWith('Error')
  }, 35000)
})
