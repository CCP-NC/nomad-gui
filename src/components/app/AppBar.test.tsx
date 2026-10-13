import {
  Outlet,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import {beforeEach, describe, expect, it} from 'vitest'

import {
  act,
  createMatchMedia,
  fireEvent,
  renderRouterProvider,
  renderWithRouter,
  screen,
  within,
} from '../../utils/test.helper'
import {systemNotifications} from '../notifications/useSystemNotifications'
import NotFound from '../routing/NotFound'
import {LOCAL_STORAGE_KEY} from '../userStorage/StorageBackend'
import AppBar from './AppBar'

const originalMatchMedia = window.matchMedia

beforeEach(() => {
  localStorage.clear()
  window.matchMedia = originalMatchMedia
})

describe('AppBar', () => {
  it('should render the breadcrumbs, the notifications menu and the profile button', async () => {
    await renderWithRouter(<AppBar />)

    expect(
      screen.getByRole('navigation', {name: 'breadcrumb'}),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: 'notifications'}),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'Profile'})).toBeInTheDocument()
  })

  it('should show unseen system notifications and dismiss them', async () => {
    await renderWithRouter(<AppBar />)

    const region = screen.getByRole('region', {name: 'System notifications'})
    expect(within(region).getAllByRole('alert')).toHaveLength(
      systemNotifications.length,
    )

    for (const close of within(region).getAllByRole('button', {
      name: /close/i,
    })) {
      act(() => fireEvent.click(close))
    }

    expect(
      screen.queryByRole('region', {name: 'System notifications'}),
    ).not.toBeInTheDocument()
  })

  it('should not show system notifications that have been seen', async () => {
    localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify({
        system_notifications: {seen: systemNotifications.map((n) => n.id)},
      }),
    )

    await renderWithRouter(<AppBar />)

    expect(
      screen.queryByRole('region', {name: 'System notifications'}),
    ).not.toBeInTheDocument()
  })

  it('should not render the navigation button on large screens', async () => {
    window.matchMedia = createMatchMedia(1400)
    await renderWithRouter(<AppBar />)

    expect(screen.queryByTestId('navigation-button')).not.toBeInTheDocument()
  })

  it('should open the main menu in a drawer on small screens and close it after navigation', async () => {
    window.matchMedia = createMatchMedia(800)
    await renderWithRouter(<AppBar />)

    // The drawer is a temporary one, so its content is only mounted on open.
    expect(
      screen.queryByRole('navigation', {name: 'main menu'}),
    ).not.toBeInTheDocument()

    act(() => fireEvent.click(screen.getByTestId('navigation-button')))

    const menu = screen.getByRole('navigation', {name: 'main menu'})
    act(() =>
      fireEvent.click(within(menu).getByRole('link', {name: 'Projects'})),
    )

    // Closing has no exit transition, so the drawer is removed immediately.
    expect(
      screen.queryByRole('navigation', {name: 'main menu'}),
    ).not.toBeInTheDocument()
  })

  it('should render on routes that have no page layout', async () => {
    // The regression this component exists for: a route that renders no `Page`
    // (here the not-found component) must still get breadcrumbs and the
    // notifications menu.
    const rootRoute = createRootRoute({
      component: () => (
        <>
          <AppBar />
          <Outlet />
        </>
      ),
    })
    const indexRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/',
      component: () => <div>index content</div>,
    })
    const router = createRouter({
      routeTree: rootRoute.addChildren([indexRoute]),
      history: createMemoryHistory({initialEntries: ['/nope']}),
      defaultNotFoundComponent: NotFound,
      defaultPendingMinMs: 0,
    })

    await renderRouterProvider(router)

    expect(screen.getByText('Route not found')).toBeInTheDocument()

    const breadcrumbs = screen.getByRole('navigation', {name: 'breadcrumb'})
    expect(within(breadcrumbs).getByText('nope')).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: 'notifications'}),
    ).toBeInTheDocument()
  })
})
