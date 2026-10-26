import {MenuItem} from '@mui/material'
import {
  Link,
  Outlet,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import {act, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {renderRouterProvider} from '../../utils/test.helper'
import RowContextMenu from '../table/RowContextMenu'
import KeepAliveOutlet from './KeepAliveOutlet'

// jsdom does not implement scrolling; the router's scroll restoration calls
// this on every navigation.
window.scrollTo = vi.fn()

const appRender = vi.fn()
const layoutMount = vi.fn()

function CounterPage({testId}: {testId: string}) {
  const [count, setCount] = useState(0)
  return (
    <div data-testid={testId}>
      <div data-testid={`${testId}-count`}>{count}</div>
      <button onClick={() => setCount((current) => current + 1)}>
        increment {testId}
      </button>
    </div>
  )
}

function createTestRouter(initialPath: string) {
  const rootRoute = createRootRoute({component: KeepAliveOutlet})
  const appRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/apps/$appId',
    staticData: {keepAlive: true},
    component: function AppPage() {
      appRender()
      const {appId} = appRoute.useParams()
      return <CounterPage testId={`app-${appId}`} />
    },
  })
  const entryRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/entry',
    component: () => <CounterPage testId='entry' />,
  })
  // Layout route with nested tabs, mirroring the project page: only the
  // entries tab opts in to keep-alive.
  const layoutRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/project/$projectId',
    component: function ProjectLayout() {
      useState(layoutMount)
      return (
        <div data-testid='layout'>
          <Outlet />
        </div>
      )
    },
  })
  const entriesTabRoute = createRoute({
    getParentRoute: () => layoutRoute,
    path: '/entries',
    staticData: {keepAlive: true},
    component: () => <CounterPage testId='entries-tab' />,
  })
  const filesTabRoute = createRoute({
    getParentRoute: () => layoutRoute,
    path: '/files',
    component: () => (
      <>
        <CounterPage testId='files-tab' />
        <RowContextMenu>
          <MenuItem component={Link} to={'/entry' as never}>
            Open entry
          </MenuItem>
        </RowContextMenu>
      </>
    ),
  })
  // Keep-alive route whose match id varies with search params via loaderDeps.
  const searchRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/search',
    staticData: {keepAlive: true},
    validateSearch: (search) => search as {q?: string},
    loaderDeps: ({search}) => search,
    component: () => <CounterPage testId='search-page' />,
  })
  const routeTree = rootRoute.addChildren([
    appRoute,
    entryRoute,
    layoutRoute.addChildren([entriesTabRoute, filesTabRoute]),
    searchRoute,
  ])
  return createRouter({
    routeTree,
    history: createMemoryHistory({initialEntries: [initialPath]}),
    defaultNotFoundComponent: () => (
      <div data-testid='not-found'>not found</div>
    ),
    defaultPendingMinMs: 0,
  })
}

type TestRouter = ReturnType<typeof createTestRouter>

async function navigate(
  router: TestRouter,
  to: string,
  search?: Record<string, unknown>,
) {
  // The global Register interface types navigate against the real app's
  // route tree, so the test route paths need a cast.
  await router.navigate({to, search} as never)
}

async function renderRouter(initialPath: string) {
  const router = createTestRouter(initialPath)
  await renderRouterProvider(router)
  return router
}

describe('KeepAliveOutlet', () => {
  it('preserves keep-alive route state and DOM across navigation', async () => {
    const user = userEvent.setup()
    const router = await renderRouter('/apps/a')

    await user.click(await screen.findByText('increment app-a'))
    expect(screen.getByTestId('app-a-count')).toHaveTextContent('1')

    await navigate(router, '/entry')
    expect(await screen.findByTestId('entry')).toBeVisible()
    // The keep-alive page stays mounted but hidden.
    expect(screen.getByTestId('app-a')).toBeInTheDocument()
    expect(screen.getByTestId('app-a')).not.toBeVisible()

    await navigate(router, '/apps/a')
    expect(screen.getByTestId('app-a-count')).toHaveTextContent('1')
    expect(screen.getByTestId('app-a')).toBeVisible()
    // The non-keep-alive route was unmounted.
    expect(screen.queryByTestId('entry')).not.toBeInTheDocument()
  })

  it('does not re-render the frozen route while it is inactive', async () => {
    const user = userEvent.setup()
    const router = await renderRouter('/apps/a')
    await screen.findByTestId('app-a')

    await navigate(router, '/entry')
    const rendersWhileHidden = appRender.mock.calls.length

    // Updates on the active route must not reach the frozen one.
    await user.click(screen.getByText('increment entry'))
    await user.click(screen.getByText('increment entry'))
    expect(appRender.mock.calls.length).toBe(rendersWhileHidden)
  })

  it('does not keep non-opted-in routes alive', async () => {
    const user = userEvent.setup()
    const router = await renderRouter('/entry')

    await user.click(await screen.findByText('increment entry'))
    expect(screen.getByTestId('entry-count')).toHaveTextContent('1')

    await navigate(router, '/apps/a')
    await screen.findByTestId('app-a')
    expect(screen.queryByTestId('entry')).not.toBeInTheDocument()

    await navigate(router, '/entry')
    expect(await screen.findByTestId('entry-count')).toHaveTextContent('0')
  })

  it('caches different path params independently', async () => {
    const user = userEvent.setup()
    const router = await renderRouter('/apps/a')

    await user.click(await screen.findByText('increment app-a'))

    await navigate(router, '/apps/b')
    await screen.findByTestId('app-b')
    expect(screen.getByTestId('app-b-count')).toHaveTextContent('0')
    await user.click(screen.getByText('increment app-b'))
    await user.click(screen.getByText('increment app-b'))

    await navigate(router, '/apps/a')
    expect(screen.getByTestId('app-a-count')).toHaveTextContent('1')

    await navigate(router, '/apps/b')
    expect(screen.getByTestId('app-b-count')).toHaveTextContent('2')
  })

  it('keeps the layout alive when left from an opted-in nested route', async () => {
    const user = userEvent.setup()
    const router = await renderRouter('/project/p1/entries')

    await user.click(await screen.findByText('increment entries-tab'))
    expect(screen.getByTestId('entries-tab-count')).toHaveTextContent('1')

    // Visiting a route outside the layout freezes the whole layout subtree,
    // including the active tab.
    await navigate(router, '/entry')
    await screen.findByTestId('entry')
    expect(screen.getByTestId('entries-tab')).toBeInTheDocument()
    expect(screen.getByTestId('entries-tab')).not.toBeVisible()

    await navigate(router, '/project/p1/entries')
    expect(screen.getByTestId('entries-tab-count')).toHaveTextContent('1')
    expect(screen.getByTestId('entries-tab')).toBeVisible()
    expect(layoutMount).toHaveBeenCalledTimes(1)
  })

  it('does not keep the layout alive when left from another nested route', async () => {
    const user = userEvent.setup()
    const router = await renderRouter('/project/p1/files')

    await user.click(await screen.findByText('increment files-tab'))
    await navigate(router, '/entry')
    await screen.findByTestId('entry')
    expect(screen.queryByTestId('layout')).not.toBeInTheDocument()

    await navigate(router, '/project/p1/files')
    expect(await screen.findByTestId('files-tab-count')).toHaveTextContent('0')
    expect(layoutMount).toHaveBeenCalledTimes(2)
  })

  it('switches between nested routes without remounting the layout', async () => {
    const router = await renderRouter('/project/p1/files')
    await screen.findByTestId('files-tab')

    await navigate(router, '/project/p1/entries')
    await screen.findByTestId('entries-tab')
    await navigate(router, '/project/p1/files')
    await screen.findByTestId('files-tab')
    await navigate(router, '/project/p1/entries')
    await screen.findByTestId('entries-tab')
    expect(layoutMount).toHaveBeenCalledTimes(1)
  })

  it('leaves no overlay on screen after a row menu link', async () => {
    const user = userEvent.setup()
    const {container} = await renderRouterProvider(
      createTestRouter('/project/p1/files'),
    )

    await user.click(await screen.findByRole('button', {name: 'Row actions'}))
    await user.click(await screen.findByRole('menuitem', {name: 'Open entry'}))
    await screen.findByTestId('entry')

    // The menu closes with an exit transition, which a frozen page could not
    // finish: its portaled backdrop would block the new page.
    await waitFor(() => {
      expect(document.querySelector('.MuiModal-root')).toBeNull()
      expect(document.body.style.overflow).not.toBe('hidden')
      expect(container).not.toHaveAttribute('aria-hidden')
    })
  })

  it('lets nested tabs switch normally inside a revived layout', async () => {
    const user = userEvent.setup()
    const router = await renderRouter('/project/p1/entries')

    await user.click(await screen.findByText('increment entries-tab'))
    await navigate(router, '/entry')
    await navigate(router, '/project/p1/files')

    // Same layout cache entry: switching to another tab inside the revived
    // layout unmounts the previous tab as with a plain outlet.
    await screen.findByTestId('files-tab')
    expect(screen.queryByTestId('entries-tab')).not.toBeInTheDocument()

    await navigate(router, '/project/p1/entries')
    expect(await screen.findByTestId('entries-tab-count')).toHaveTextContent(
      '0',
    )
    expect(layoutMount).toHaveBeenCalledTimes(1)
  })

  it('keeps one cache entry when loaderDeps change the match id', async () => {
    const user = userEvent.setup()
    const router = await renderRouter('/search?q=1')

    await user.click(await screen.findByText('increment search-page'))
    await navigate(router, '/entry')

    // Returning with different search params changes the match id (it hashes
    // loaderDeps) but must hit the same cache entry: the cache is keyed by
    // routeId + pathname.
    await navigate(router, '/search', {q: '2'})
    expect(screen.getAllByTestId('search-page')).toHaveLength(1)
    expect(screen.getByTestId('search-page-count')).toHaveTextContent('1')
  })

  it('evicts the least recently used entry beyond the cache limit', async () => {
    const router = await renderRouter('/apps/a')
    await screen.findByTestId('app-a')

    await navigate(router, '/apps/b')
    await navigate(router, '/apps/c')
    expect(screen.getByTestId('app-a')).toBeInTheDocument()

    // A fourth keep-alive instance exceeds MAX_KEEP_ALIVE_ENTRIES (3): the
    // least recently used one (a) is evicted.
    await navigate(router, '/apps/d')
    await screen.findByTestId('app-d')
    expect(screen.queryByTestId('app-a')).not.toBeInTheDocument()
    expect(screen.getByTestId('app-b')).toBeInTheDocument()
    expect(screen.getByTestId('app-c')).toBeInTheDocument()
  })

  it('renders the not found component for an unmatched path', async () => {
    // An unmatched path resolves to the root match alone, so there is no child
    // match to key the cache on. The outlet must still render, otherwise the
    // router's not-found component never reaches the screen.
    await renderRouter('/does-not-exist')
    expect(await screen.findByTestId('not-found')).toBeInTheDocument()
  })

  it('renders the not found component after leaving a keep-alive route', async () => {
    const router = await renderRouter('/apps/a')
    await screen.findByTestId('app-a')

    await navigate(router, '/does-not-exist')
    expect(await screen.findByTestId('not-found')).toBeInTheDocument()
    // The kept-alive route stays mounted but frozen alongside it.
    expect(screen.getByTestId('app-a')).toBeInTheDocument()
  })
})
