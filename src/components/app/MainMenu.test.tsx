import {List} from '@mui/material'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import userEvent from '@testing-library/user-event'
import {useMemo, useState} from 'react'
import {vi} from 'vitest'

import config from '../../config'
import {mainMenuCollapsedWidth, mainMenuExpandedWidth} from '../../constants'
import {
  act,
  render,
  renderWithRouter,
  screen,
  within,
} from '../../utils/test.helper'
import {TEST_STORAGE_KEY} from '../userStorage/testUtils'
import MainMenu, {MainMenuItem, MainMenuProps} from './MainMenu'
import {isAppSearchPath} from './useAutoCollapse'
import {mainMenuContext} from './useMainMenu'

/**
 * Minimal menu harness to test items with sub items without depending on the
 * actual menu contents.
 */
function TestMenu({
  defaultCollapsed = false,
  onParentClick,
}: {
  defaultCollapsed?: boolean
  onParentClick?: () => void
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const value = useMemo(
    () => ({collapsed, setCollapsed, depth: 0}),
    [collapsed],
  )
  return (
    <mainMenuContext.Provider value={value}>
      <List>
        <MainMenuItem label='Parent' icon='parent-icon' onClick={onParentClick}>
          <MainMenuItem label='Child' icon='child-icon' />
        </MainMenuItem>
      </List>
    </mainMenuContext.Provider>
  )
}

it('renders the menu items with labels and links', async () => {
  await renderWithRouter(<MainMenu />)
  expect(screen.getByRole('link', {name: 'Projects'})).toHaveAttribute(
    'href',
    '/projects',
  )
  expect(screen.getByText('Apps')).toBeInTheDocument()
  expect(screen.getByText('Groups')).toBeInTheDocument()
})

describe('dashboards menu item', () => {
  const dashboards = config.dashboards
  afterEach(() => {
    config.dashboards = dashboards
  })

  it('is shown when dashboards are enabled', async () => {
    await renderWithRouter(<MainMenu />)
    expect(screen.getByRole('link', {name: 'Dashboards'})).toHaveAttribute(
      'href',
      '/dashboards',
    )
  })

  it('is hidden when dashboards are disabled', async () => {
    config.dashboards = {enabled: false}
    await renderWithRouter(<MainMenu />)
    expect(screen.queryByText('Dashboards')).not.toBeInTheDocument()
  })
})

/**
 * Assets are served either as a URL or inlined as a data URI depending on their
 * size, and the color variant follows the color mode. The logo is therefore
 * identified by its file name or, when inlined, by its viewBox.
 */
function homeLogoVariant() {
  const home = screen.getByRole('link', {name: 'Home'})
  const src = decodeURIComponent(
    within(home).getByRole('img').getAttribute('src') ?? '',
  )
  return src.includes('nomad_logo_full') || src.includes('0 0 620 111')
    ? 'full'
    : 'square'
}

it('shows the full logo without a label on the home item', async () => {
  await renderWithRouter(<MainMenu />)
  const home = screen.getByRole('link', {name: 'Home'})
  expect(home).toHaveAttribute('href', '/')
  expect(home).toHaveTextContent('')
  expect(homeLogoVariant()).toBe('full')

  await userEvent.click(screen.getByTestId('main-menu-collapse-toggle'))
  expect(homeLogoVariant()).toBe('square')
})

it('collapses and uncollapses through the toggle', async () => {
  await renderWithRouter(<MainMenu />)
  const menu = screen.getByRole('navigation', {name: 'main menu'})
  expect(menu).toHaveStyle({width: `${mainMenuExpandedWidth}px`})
  expect(screen.getByText('Collapse menu')).toBeInTheDocument()

  await userEvent.click(screen.getByTestId('main-menu-collapse-toggle'))
  expect(menu).toHaveStyle({width: `${mainMenuCollapsedWidth}px`})
  // The labels give way to the icons, but they still name their item
  expect(screen.queryByText('Apps')).not.toBeInTheDocument()
  expect(screen.getByRole('button', {name: 'Expand menu'})).toBeInTheDocument()

  await userEvent.click(screen.getByTestId('main-menu-collapse-toggle'))
  expect(menu).toHaveStyle({width: `${mainMenuExpandedWidth}px`})
  expect(screen.getByText('Collapse menu')).toBeInTheDocument()
  expect(screen.getByText('Apps')).toBeInTheDocument()
})

it('shows label tooltips only while collapsed', async () => {
  await renderWithRouter(<MainMenu />)
  await userEvent.hover(screen.getByRole('link', {name: 'Projects'}))
  expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()

  await userEvent.click(screen.getByTestId('main-menu-collapse-toggle'))
  await userEvent.hover(screen.getByRole('link', {name: 'Projects'}))
  const tooltip = await screen.findByRole('tooltip')
  expect(tooltip).toHaveTextContent('Projects')
})

it('does not show the toggle when collapsing is disabled', async () => {
  await renderWithRouter(<MainMenu disableCollapse />)
  expect(
    screen.queryByTestId('main-menu-collapse-toggle'),
  ).not.toBeInTheDocument()
})

it('expands and collapses sub items through the toggle', async () => {
  render(<TestMenu />)
  expect(screen.queryByText('Child')).not.toBeInTheDocument()

  await userEvent.click(screen.getByTestId('toggle'))
  expect(screen.getByText('Child')).toBeInTheDocument()

  await userEvent.click(screen.getByTestId('toggle'))
  expect(screen.queryByText('Child')).not.toBeInTheDocument()
})

it('does not expand sub items when the item itself is clicked', async () => {
  const handleClick = vi.fn()
  render(<TestMenu onParentClick={handleClick} />)

  await userEvent.click(screen.getByText('Parent'))
  expect(handleClick).toHaveBeenCalled()
  expect(screen.queryByText('Child')).not.toBeInTheDocument()
})

it('stays collapsed when a parent item is clicked while collapsed', async () => {
  const handleClick = vi.fn()
  render(<TestMenu defaultCollapsed onParentClick={handleClick} />)
  expect(screen.queryByText('Child')).not.toBeInTheDocument()
  expect(screen.queryByText('Parent')).not.toBeInTheDocument()

  // The item only acts as a link/button: the menu is left to its toggle
  const parent = screen.getByRole('button', {name: 'Parent'})
  await userEvent.click(parent)
  expect(handleClick).toHaveBeenCalled()
  // Only the label of the item itself: clicking it also hovers it, which brings
  // up the tooltip that names it while collapsed.
  expect(within(parent).queryByText('Parent')).not.toBeInTheDocument()
  expect(screen.queryByText('Child')).not.toBeInTheDocument()
})

/** Seeds the per-user storage that backs `useUserStoragePinned`. */
function seedPinned(preferences: object) {
  localStorage.setItem(TEST_STORAGE_KEY, JSON.stringify(preferences))
}

/**
 * The shared `renderWithRouter` always renders at `/` and cannot navigate, so
 * the menu gets its own router with a catch-all route. The root component does
 * not render an `Outlet`, so the catch-all only serves to make arbitrary paths
 * match.
 */
async function renderAtPath(path: string, props: MainMenuProps = {}) {
  const rootRoute = createRootRoute({
    component: () => <MainMenu {...props} />,
  })
  const catchAllRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '$',
    component: () => null,
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([catchAllRoute]),
    history: createMemoryHistory({initialEntries: [path]}),
    defaultPendingMinMs: 0,
  })
  render(<RouterProvider router={router} />)
  // The router waits for React to commit the new matches before load/navigate
  // resolve, which an awaited act() would defer until it returns: deadlock.
  await router.load()
  return router
}

async function navigate(
  router: Awaited<ReturnType<typeof renderAtPath>>,
  to: string,
) {
  // The global Register interface types navigate against the real app's
  // route tree, so the test route paths need a cast.
  await router.navigate({to} as never)
}

describe('pinned sub items', () => {
  beforeEach(() => localStorage.clear())

  it('shows pinned items as sub items of the matching menu item', async () => {
    seedPinned({
      apps: {pinned: [{id: 'app-1', title: 'My App', path: '/apps/app-1'}]},
      projects: {
        pinned: [{id: 'p-1', title: 'My Project', path: '/projects/p-1'}],
      },
    })
    await renderWithRouter(<MainMenu />)
    expect(screen.queryByText('My App')).not.toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', {name: 'Show Apps sub items'}),
    )
    expect(screen.getByRole('link', {name: /My App/})).toHaveAttribute(
      'href',
      '/apps/app-1',
    )
    // Each section keeps its own expanded state
    expect(screen.queryByText('My Project')).not.toBeInTheDocument()
  })

  it('remembers which items show their sub items across mounts', async () => {
    seedPinned({
      apps: {pinned: [{id: 'app-1', title: 'My App', path: '/apps/app-1'}]},
    })
    const {unmount} = await renderWithRouter(<MainMenu />)
    expect(screen.queryByText('My App')).not.toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', {name: 'Show Apps sub items'}),
    )
    expect(screen.getByText('My App')).toBeInTheDocument()
    expect(
      JSON.parse(localStorage.getItem(TEST_STORAGE_KEY) ?? '{}'),
    ).toMatchObject({mainMenu: {expanded: {Apps: true}}})
    unmount()

    await renderWithRouter(<MainMenu />)
    expect(screen.getByText('My App')).toBeInTheDocument()
  })

  it('has no toggle for a menu item without pinned items', async () => {
    await renderWithRouter(<MainMenu />)
    expect(
      screen.queryByRole('button', {name: 'Show Apps sub items'}),
    ).not.toBeInTheDocument()
  })
})

describe('current page highlight', () => {
  beforeEach(() => localStorage.clear())

  /**
   * Only the weight is asserted: the colors come from the theme as CSS
   * variables, which jsdom does not resolve.
   */
  const bold = {fontWeight: '700'}

  const pinnedProject = {
    projects: {
      pinned: [{id: 'p-1', title: 'My Project', path: '/projects/p-1'}],
    },
  }

  it('highlights the item of the section the user is in', async () => {
    await renderAtPath('/projects')
    expect(screen.getByText('Projects')).toHaveStyle(bold)
    expect(screen.getByText('Apps')).not.toHaveStyle(bold)
  })

  it('keeps the item highlighted on a subpath of its section', async () => {
    await renderAtPath('/projects/p-1/uploads')
    expect(screen.getByText('Projects')).toHaveStyle(bold)
  })

  /**
   * The highlight of a pinned item hangs off the `data-status` that the router
   * puts on the item that matches, which is what the menu styles against. The
   * style itself is not asserted: it is a descendant rule, and jsdom resolves
   * those in document order rather than by specificity.
   */
  function pinnedProjectItem() {
    return screen.getByRole('link', {name: /My Project/})
  }

  it('marks the pinned item of the page being shown', async () => {
    seedPinned(pinnedProject)
    // The section is expanded by default while the user is inside of it
    const router = await renderAtPath('/projects/p-1')
    expect(pinnedProjectItem()).toHaveAttribute('data-status', 'active')

    await navigate(router, '/projects/p-2')
    expect(pinnedProjectItem()).not.toHaveAttribute('data-status')
  })

  it('keeps a pinned item marked on a subpath of its page', async () => {
    seedPinned(pinnedProject)
    await renderAtPath('/projects/p-1/uploads')
    expect(pinnedProjectItem()).toHaveAttribute('data-status', 'active')
  })
})

describe('auto-collapse inside an app', () => {
  function menuWidth() {
    return screen.getByRole('navigation', {name: 'main menu'})
  }

  it.each([
    ['/apps/eln', true],
    ['/apps/eln/', true],
    ['/', false],
    ['/apps', false],
    ['/apps/', false],
    ['/apps/eln/abc123', true],
    ['/apps/eln/abc123/archive/data', true],
    ['/projects/eln', false],
  ])('isAppSearchPath(%s) is %s', (path, expected) => {
    expect(isAppSearchPath(path)).toBe(expected)
  })

  it('collapses when an app page is loaded directly', async () => {
    await renderAtPath('/apps/eln')
    expect(menuWidth()).toHaveStyle({width: `${mainMenuCollapsedWidth}px`})
  })

  it.each(['/apps', '/projects'])('stays expanded on %s', async (path) => {
    await renderAtPath(path)
    expect(menuWidth()).toHaveStyle({width: `${mainMenuExpandedWidth}px`})
  })

  it('collapses on the way in and stays collapsed on the way out', async () => {
    const router = await renderAtPath('/projects')
    expect(menuWidth()).toHaveStyle({width: `${mainMenuExpandedWidth}px`})

    await navigate(router, '/apps/eln')
    expect(menuWidth()).toHaveStyle({width: `${mainMenuCollapsedWidth}px`})

    // Restoring is opt-in, and the menu does not ask for it.
    await navigate(router, '/projects')
    expect(menuWidth()).toHaveStyle({width: `${mainMenuCollapsedWidth}px`})
  })

  it('does not fight the toggle while inside an app', async () => {
    const router = await renderAtPath('/apps/eln')
    expect(menuWidth()).toHaveStyle({width: `${mainMenuCollapsedWidth}px`})

    await userEvent.click(screen.getByTestId('main-menu-collapse-toggle'))
    expect(menuWidth()).toHaveStyle({width: `${mainMenuExpandedWidth}px`})

    // Another page of an app is not a new entry, so the manual choice stands.
    await navigate(router, '/apps/other')
    expect(menuWidth()).toHaveStyle({width: `${mainMenuExpandedWidth}px`})
  })

  it('leaves a menu that was already collapsed before collapsed', async () => {
    const router = await renderAtPath('/projects')
    await userEvent.click(screen.getByTestId('main-menu-collapse-toggle'))
    expect(menuWidth()).toHaveStyle({width: `${mainMenuCollapsedWidth}px`})

    await navigate(router, '/apps/eln')
    expect(menuWidth()).toHaveStyle({width: `${mainMenuCollapsedWidth}px`})

    await navigate(router, '/projects')
    expect(menuWidth()).toHaveStyle({width: `${mainMenuCollapsedWidth}px`})
  })

  it('leaves a menu that cannot collapse alone', async () => {
    await renderAtPath('/apps/eln', {disableCollapse: true})
    expect(menuWidth()).toHaveStyle({width: `${mainMenuExpandedWidth}px`})
  })
})
