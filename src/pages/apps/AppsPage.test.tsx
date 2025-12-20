import {screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

/**
 * Renders the AppsPage with a mocked useApps hook.
 */
async function renderWithMock(
  useApps: () => unknown = () => ({
    data: {
      'test-app': {
        id: 'test-app',
        path: 'test',
        category: 'Theory',
        label: 'Test App',
      },
    },
    error: undefined,
  }),
) {
  vi.resetModules()
  vi.doMock('../../hooks/useApp', () => ({useApps}))
  //   const {renderWithRouteData} = await import('../../utils/test.helper')
  //   const appsRoute = (await import('./appsRoute')).default
  //   await renderWithRouteData(appsRoute)
}

describe.skip('AppsPage', () => {
  beforeAll(() => {
    window.history.replaceState(null, '', '/apps')
  })
  it('renders apps correctly', async () => {
    await renderWithMock()
    screen.getByText('Apps', {selector: 'h1'})
    screen.getByText('Test App')
  }, 60000)
  it('pins/unpins correctly', async () => {
    const user = userEvent.setup()
    await renderWithMock()

    screen.getByText('Apps', {selector: 'h1'})
    screen.getByText('Pinned apps will appear here')
    expect(screen.getAllByText('Test App')).toHaveLength(1)

    const table = screen.getByRole('table')
    const rows = within(table).getAllByRole('row')
    expect(rows.length).toBe(2)
    expect(rows[1]).toHaveTextContent('Test App')

    const pinButton = within(rows[1]).getByRole('button', {name: 'Pin'})
    within(pinButton).getByTestId('PushPinIcon')
    await user.click(pinButton)
    await waitFor(() => {
      expect(
        screen.queryByText('Pinned apps will appear here'),
      ).not.toBeInTheDocument()
    })

    const unpinButton = within(table).getByRole('button', {name: 'Pin'})
    within(unpinButton).getByTestId('CloseIcon')
    await user.click(unpinButton)
    await screen.findByText('Pinned apps will appear here')
  }, 35000)
  it('renders error correctly', async () => {
    await renderWithMock(() => ({
      data: undefined,
      error: {message: 'Error'},
    }))
    screen.getByText('Apps', {selector: 'h1'})
    screen.getByText('Error')
  }, 35000)
})
