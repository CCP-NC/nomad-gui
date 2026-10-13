import {
  Outlet,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {renderRouterProvider, screen, within} from '../../utils/test.helper'
import App from './App'

vi.mock('../devTools/useDevTools', () => ({
  default: () => ({
    registerTool: vi.fn(),
    unregisterTool: vi.fn(),
  }),
}))

vi.mock('../../hooks/useAuth', () => ({
  default: () => ({
    isAuthenticated: false,
    user: null,
  }),
}))

vi.mock('../notifications/useSystemNotifications', () => ({
  useSystemNotifications: () => ({
    notifications: [],
    markAsSeen: vi.fn(),
  }),
}))

vi.mock('./MainMenu', () => ({
  default: () => (
    <nav data-testid='main-menu'>
      <button>Menu Item</button>
    </nav>
  ),
}))

vi.mock('./AppBar', () => ({
  default: () => (
    <header data-testid='app-bar'>
      <button>Breadcrumb</button>
    </header>
  ),
}))

function createTestRouter(initialPath = '/') {
  const rootRoute = createRootRoute({
    component: App,
  })

  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: () => (
      <div>
        <button>Page Action</button>
      </div>
    ),
  })

  const entryArchiveRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/entries/$entryId/archive/$',
    component: () => (
      <div>
        <p>Archive content</p>
      </div>
    ),
  })

  const router = createRouter({
    routeTree: rootRoute.addChildren([indexRoute, entryArchiveRoute]),
    history: createMemoryHistory({initialEntries: [initialPath]}),
    defaultPendingMinMs: 0,
  })

  return router
}

async function renderApp(initialPath: string) {
  await renderRouterProvider(createTestRouter(initialPath))
}

describe('App', () => {
  it('renders "Skip to main content" as the first focusable link', async () => {
    const user = userEvent.setup()
    await renderApp('/')

    const skipNav = screen.getByRole('navigation', {name: 'Skip links'})
    const skipLink = within(skipNav).getByRole('link', {
      name: 'Skip to main content',
    })

    // First tab must land on the skip link
    await user.tab()
    expect(skipLink).toHaveFocus()
  })

  it('moves focus to #main-content when "Skip to main content" is activated', async () => {
    const user = userEvent.setup()
    await renderApp('/')

    const skipLink = screen.getByRole('link', {name: 'Skip to main content'})
    const mainContent = document.getElementById('main-content')
    expect(mainContent).toBeInTheDocument()
    expect(mainContent).not.toHaveFocus()

    await user.tab()
    expect(skipLink).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(mainContent).toHaveFocus()

    // The next tab navigates into the main content instead of MainMenu or AppBar
    await user.tab()
    expect(screen.getByRole('button', {name: 'Page Action'})).toHaveFocus()
  })

  it('renders only the main skip link on archive routes without an entry target', async () => {
    await renderApp('/entries/test-entry-123/archive/data')

    expect(
      screen.getAllByRole('link', {name: 'Skip to main content'}),
    ).toHaveLength(1)
    expect(
      screen.queryByRole('link', {name: 'Skip to entry content'}),
    ).not.toBeInTheDocument()
    expect(document.getElementById('entry-content')).not.toBeInTheDocument()
  })
})
