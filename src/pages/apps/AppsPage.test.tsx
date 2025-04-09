import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

/**
 * Renders the AppsPage with a mocked useApps hook.
 */
async function renderWithMock(
  useApps: () => unknown = () => ({
    apps: {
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
  const {renderWithRouteData} = await import('../../utils/test.helper')
  const appsRoute = (await import('./appsRoute')).default
  await renderWithRouteData(appsRoute)
}

describe('AppsPage', () => {
  beforeAll(() => {
    window.history.replaceState(null, '', '/explore')
  })
  it('renders apps correctly', async () => {
    await renderWithMock()
    screen.getByText('Apps', {selector: 'h1'})
    screen.getByText('Test App')
  }, 35000)
  it('pins/unpins correctly', async () => {
    await renderWithMock()
    screen.getByText('Apps', {selector: 'h1'})
    expect(screen.getAllByText('Test App')).toHaveLength(1)
    const pinButton = screen.getByRole('button', {name: /pin/i})
    await userEvent.click(pinButton)
    expect(screen.getAllByText('Test App')).toHaveLength(2)
    const pinButtonNew = screen.getAllByRole('button', {name: /pin/i})[0]
    await userEvent.click(pinButtonNew)
    expect(screen.getAllByText('Test App')).toHaveLength(1)
  }, 35000)
  it('renders error correctly', async () => {
    await renderWithMock(() => ({
      apps: undefined,
      error: 'Error',
    }))
    screen.getByText('Apps', {selector: 'h1'})
    screen.getByText('Error')
  }, 35000)
})
