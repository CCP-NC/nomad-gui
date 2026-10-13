import userEvent from '@testing-library/user-event'
import type {ReactNode} from 'react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {
  createMatchMedia,
  render,
  screen,
  waitFor,
  within,
} from '../../utils/test.helper'
import Breadcrumbs, {
  CrumbMetrics,
  getVisibleCrumbCount,
  splitCrumbs,
} from './Breadcrumbs'

// Note on coverage: jsdom lays nothing out - every `getBoundingClientRect`
// returns zero - and it never evaluates `@container`, so neither the real
// fitting nor the query container can be exercised here. The widths below are
// therefore stubbed, which covers the arithmetic and the wiring; that a trail
// actually folds at a given width needs a real engine. The unstubbed tests are
// just as deliberate: zero widths are exactly the "unmeasured" path a user
// sees on the first paint.

const router = vi.hoisted(() => ({
  pathname: '/',
  navigate: vi.fn(),
}))

// The shared mock at `__mocks__/@tanstack/react-router.ts` cannot be used here:
// its `useRouterState()` returns `false`, which this component would call
// `.split` on.
vi.mock('@tanstack/react-router', async () => {
  const React = await import('react')
  return {
    useRouterState: ({select}: {select: (state: unknown) => unknown}) =>
      select({location: {pathname: router.pathname}}),
    useParams: () => ({}),
    useNavigate: () => router.navigate,
    Link: React.forwardRef<
      HTMLAnchorElement,
      {to: string; children?: ReactNode}
    >(function Link({to, children, ...props}, ref) {
      return React.createElement('a', {...props, ref, href: to}, children)
    }),
  }
})

const api = vi.hoisted(() => ({graph: vi.fn()}))
vi.mock('../../api/useApi', () => ({default: () => ({graph: api.graph})}))

/** A trail of eight crumbs - the home icon, `schemas`, and `a` through `f` -
 *  with plain string labels and no async work. */
const DEEP_PATH = '/schemas/a/b/c/d/e/f'

type WidthStub = {
  /** Width available to the row. */
  root?: number
  /** Width of every crumb, unless `crumbs` overrides it per index. */
  crumb?: number
  crumbs?: number[]
  separator?: number
  ellipsis?: number
}

/**
 * Stubs the only measurements the component makes. Everything else keeps
 * jsdom's zero, so an element we do not care about cannot silently contribute.
 */
function stubWidths({
  root = 0,
  crumb = 0,
  crumbs,
  separator = 0,
  ellipsis = 0,
}: WidthStub) {
  const widthOf = (element: HTMLElement) => {
    if (element.dataset.testid === 'breadcrumbs') return root
    if ('separatorProbe' in element.dataset) return separator
    if ('ellipsisProbe' in element.dataset) return ellipsis
    if ('crumbProbe' in element.dataset) {
      const probes = Array.from(document.querySelectorAll('[data-crumb-probe]'))
      return crumbs?.[probes.indexOf(element)] ?? crumb
    }
    return 0
  }

  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      const width = widthOf(this)
      return {
        width,
        height: 0,
        top: 0,
        left: 0,
        right: width,
        bottom: 0,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect
    },
  )
}

const nav = () => screen.getByRole('navigation', {name: 'breadcrumb'})

/** The crumb labels the row actually shows, in order. Separators are
 *  `aria-hidden`, so the role query skips them; the home crumb is an icon and
 *  contributes an empty string. */
const visibleLabels = () =>
  within(nav())
    .getAllByRole('listitem')
    .map((item) => item.textContent?.trim())

const metrics = (
  over: Partial<CrumbMetrics> & Pick<CrumbMetrics, 'crumbWidths'>,
): CrumbMetrics => ({
  separatorWidth: 0,
  ellipsisWidth: 0,
  ...over,
})

describe('getVisibleCrumbCount', () => {
  it('shows the whole trail while the width is unknown', () => {
    // The first paint and any engine without a working ResizeObserver. Hiding
    // crumbs we have not measured would be a guess; showing them all is not.
    expect(
      getVisibleCrumbCount(
        metrics({crumbWidths: [10, 10, 10, 10], separatorWidth: 5}),
      ),
    ).toBe(4)
  })

  it.each([
    {available: 40, expected: 3, description: 'fits exactly'},
    {available: 39, expected: 2, description: 'misses by a pixel'},
  ])('collapses when the trail $description', ({available, expected}) => {
    expect(
      getVisibleCrumbCount(
        metrics({
          crumbWidths: [10, 10, 10],
          separatorWidth: 5,
          availableWidth: available,
        }),
      ),
    ).toBe(expected)
  })

  it.each([
    {crumbWidths: [], expected: 0},
    {crumbWidths: [10], expected: 1},
    {crumbWidths: [10, 10], expected: 2},
  ])(
    'keeps $expected crumb(s) with nothing between home and the current page',
    ({crumbWidths, expected}) => {
      expect(
        getVisibleCrumbCount(metrics({crumbWidths, availableWidth: 0})),
      ).toBe(expected)
    },
  )

  it('never drops below the home crumb and the current page', () => {
    expect(
      getVisibleCrumbCount(
        metrics({crumbWidths: [10, 10, 10, 10], availableWidth: 0}),
      ),
    ).toBe(2)
  })

  it('drops the crumb furthest from the current page first', () => {
    // The ellipsis has to be cheaper than a crumb for a one-crumb collapse to
    // pay for itself at all - at equal cost the full trail always wins.
    const count = getVisibleCrumbCount(
      metrics({
        crumbWidths: [10, 10, 10, 10, 10],
        ellipsisWidth: 5,
        availableWidth: 45,
      }),
    )
    expect(count).toBe(4)
    expect(splitCrumbs(['home', 'a', 'b', 'c', 'now'], count)).toEqual({
      visible: ['home', 'b', 'c', 'now'],
      collapsed: ['a'],
    })
  })

  it.each([
    {available: 50, expected: 5, description: 'no chip is needed'},
    {available: 49, expected: 3, description: 'the chip has to be paid for'},
  ])('charges for the ellipsis when $description', ({available, expected}) => {
    // The full trail is the one layout without an ellipsis, so it can be
    // narrower than the layout one crumb below it - which is why it is checked
    // on its own rather than as the top of the loop.
    expect(
      getVisibleCrumbCount(
        metrics({
          crumbWidths: [10, 10, 10, 10, 10],
          ellipsisWidth: 10,
          availableWidth: available,
        }),
      ),
    ).toBe(expected)
  })

  it.each([
    {separator: 0, expected: 4},
    {separator: 5, expected: 3},
  ])('charges for separators ($separator px each)', ({separator, expected}) => {
    expect(
      getVisibleCrumbCount(
        metrics({
          crumbWidths: [10, 10, 10, 10],
          separatorWidth: separator,
          availableWidth: 45,
        }),
      ),
    ).toBe(expected)
  })

  it('never sacrifices the current page to fit an ancestor', () => {
    // Dropping the 500px current page would leave room for both ancestors.
    // Truncating what you are looking at to show more of where you came from
    // is the wrong trade, so it is kept and the ancestors go to the menu.
    const count = getVisibleCrumbCount(
      metrics({
        crumbWidths: [10, 10, 10, 500],
        ellipsisWidth: 10,
        availableWidth: 100,
      }),
    )
    expect(count).toBe(2)
    expect(splitCrumbs(['home', 'a', 'b', 'now'], count)).toEqual({
      visible: ['home', 'now'],
      collapsed: ['a', 'b'],
    })
  })

  it('keeps the visible ancestors contiguous', () => {
    // The narrow crumb at index 1 would fit, but reaching it means jumping the
    // 500px one at index 2 - and `home … a › now` where `a` does not precede
    // `now` reads as a bug rather than as a shortcut.
    const count = getVisibleCrumbCount(
      metrics({
        crumbWidths: [10, 10, 500, 10, 10],
        ellipsisWidth: 10,
        availableWidth: 60,
      }),
    )
    expect(count).toBe(3)
    expect(splitCrumbs(['home', 'a', 'wide', 'c', 'now'], count)).toEqual({
      visible: ['home', 'c', 'now'],
      collapsed: ['a', 'wide'],
    })
  })
})

describe('splitCrumbs', () => {
  it.each([3, 4])('returns the trail untouched when %i crumbs fit', (count) => {
    expect(splitCrumbs(['home', 'a', 'now'], count)).toEqual({
      visible: ['home', 'a', 'now'],
      collapsed: [],
    })
  })

  it('collapses everything between home and the current page', () => {
    expect(splitCrumbs(['home', 'a', 'b', 'c', 'now'], 2)).toEqual({
      visible: ['home', 'now'],
      collapsed: ['a', 'b', 'c'],
    })
  })

  it('keeps the collapsed crumbs in trail order', () => {
    expect(splitCrumbs(['home', 'a', 'b', 'c', 'now'], 4).collapsed).toEqual([
      'a',
    ])
  })
})

describe('Breadcrumbs', () => {
  const originalMatchMedia = window.matchMedia

  beforeEach(() => {
    router.pathname = DEEP_PATH
    router.navigate.mockReset()
    api.graph.mockReset()
  })

  afterEach(() => {
    // `vite.config.mts` sets `clearMocks` but not `restoreMocks`, so the
    // `getBoundingClientRect` implementation would otherwise leak between tests.
    vi.restoreAllMocks()
    window.matchMedia = originalMatchMedia
  })

  it('renders one breadcrumb landmark', () => {
    render(<Breadcrumbs />)

    expect(
      screen.getAllByRole('navigation', {name: 'breadcrumb'}),
    ).toHaveLength(1)
  })

  it('exposes Home as one link without a nested button', () => {
    render(<Breadcrumbs />)

    const home = within(nav()).getByRole('link', {name: 'Home'})
    expect(home).toHaveAttribute('href', '/')
    expect(home.querySelector('button')).toBeNull()
  })

  it('keeps the measurement layer outside the landmark', () => {
    render(<Breadcrumbs />)

    // `getByText` does not filter `aria-hidden`, so probes inside the nav would
    // double every crumb for anything scoping queries to it - which
    // `AppBar.test.tsx` does. This is the guard for that.
    expect(within(nav()).getAllByText('f')).toHaveLength(1)
    expect(nav()).not.toContainElement(screen.getByTestId('breadcrumbs-probes'))
  })

  it('shows the whole trail when nothing has been measured', () => {
    render(<Breadcrumbs />)

    expect(visibleLabels()).toEqual([
      '',
      'schemas',
      'a',
      'b',
      'c',
      'd',
      'e',
      'f',
    ])
    expect(
      screen.queryByRole('button', {name: /hidden breadcrumbs/i}),
    ).not.toBeInTheDocument()
  })

  it('establishes a named query container on the measured element', () => {
    render(<Breadcrumbs />)

    expect(screen.getByTestId('breadcrumbs')).toHaveStyle({
      containerType: 'inline-size',
      containerName: 'breadcrumbs',
    })
  })

  it('keeps the probe layer positioned against the row', () => {
    render(<Breadcrumbs />)

    // `container-type` does not make an element a containing block for
    // absolutely positioned descendants, so without this the probe layer
    // resolves against the app bar's header, escapes the row's clip and
    // widens the page by the whole trail. jsdom lays nothing out and so
    // cannot catch that directly - this pins the property that prevents it.
    expect(screen.getByTestId('breadcrumbs')).toHaveStyle({
      position: 'relative',
      overflow: 'clip',
    })
  })

  it('gives the measurement layer one probe per crumb and no links', () => {
    render(<Breadcrumbs />)

    const layer = screen.getByTestId('breadcrumbs-probes')
    expect(layer).toHaveAttribute('aria-hidden', 'true')
    expect(layer.querySelectorAll('[data-crumb-probe]')).toHaveLength(8)
    expect(layer.querySelectorAll('[data-separator-probe]')).toHaveLength(1)
    expect(layer.querySelectorAll('[data-ellipsis-probe]')).toHaveLength(1)
    expect(within(layer).queryAllByRole('link', {hidden: true})).toHaveLength(0)
  })

  it('shows only the crumbs that fit, nearest the current page', () => {
    stubWidths({root: 400, crumb: 100, separator: 10, ellipsis: 50})
    render(<Breadcrumbs />)

    expect(visibleLabels()).toEqual(['', '…', 'e', 'f'])
  })

  it('puts the crumbs it dropped into the overflow menu, in trail order', async () => {
    const user = userEvent.setup()
    stubWidths({root: 400, crumb: 100, separator: 10, ellipsis: 50})
    render(<Breadcrumbs />)

    const ellipsis = screen.getByRole('button', {name: /hidden breadcrumbs/i})
    expect(ellipsis).toHaveAttribute('aria-expanded', 'false')

    await user.click(ellipsis)

    expect(
      screen.getAllByRole('menuitem').map((item) => item.textContent),
    ).toEqual(['schemas', 'a', 'b', 'c', 'd'])
    // Held from before the click rather than re-queried: an open MUI `Menu`
    // marks the rest of the page `aria-hidden`, so the trigger is no longer
    // reachable by role while its own menu is up.
    expect(ellipsis).toHaveAttribute('aria-expanded', 'true')
  })

  it('navigates when a collapsed crumb is chosen from the menu', async () => {
    const user = userEvent.setup()
    stubWidths({root: 400, crumb: 100, separator: 10, ellipsis: 50})
    render(<Breadcrumbs />)

    await user.click(screen.getByRole('button', {name: /hidden breadcrumbs/i}))
    await user.click(screen.getByRole('menuitem', {name: 'a'}))

    expect(router.navigate).toHaveBeenCalledWith({to: '/schemas/a'})
  })

  it('opens the overflow menu from the keyboard', async () => {
    const user = userEvent.setup()
    stubWidths({root: 400, crumb: 100, separator: 10, ellipsis: 50})
    render(<Breadcrumbs />)

    screen.getByRole('button', {name: /hidden breadcrumbs/i}).focus()
    await user.keyboard('{Enter}')

    expect(screen.getAllByRole('menuitem').length).toBeGreaterThan(0)
  })

  it('links every crumb but the current page', () => {
    render(<Breadcrumbs />)

    expect(within(nav()).getByRole('link', {name: 'e'})).toHaveAttribute(
      'href',
      '/schemas/a/b/c/d/e',
    )
    expect(
      within(nav()).queryByRole('link', {name: 'f'}),
    ).not.toBeInTheDocument()
    expect(within(nav()).getByText('f')).toHaveAttribute('aria-current', 'page')
  })

  it('re-fits after a route change without any resize', () => {
    stubWidths({root: 400, crumb: 100, separator: 10, ellipsis: 50})
    const {rerender} = render(<Breadcrumbs />)
    expect(visibleLabels()).toEqual(['', '…', 'e', 'f'])

    router.pathname = '/schemas/a'
    rerender(<Breadcrumbs />)

    // Three crumbs at 100px fit in 400px, so nothing collapses any more.
    expect(visibleLabels()).toEqual(['', 'schemas', 'a'])
  })

  it('re-expands when the container grows, and then holds still', () => {
    stubWidths({root: 400, crumb: 100, separator: 10, ellipsis: 50})
    const {rerender} = render(<Breadcrumbs />)
    expect(visibleLabels()).toEqual(['', '…', 'e', 'f'])

    stubWidths({root: 2000, crumb: 100, separator: 10, ellipsis: 50})
    rerender(<Breadcrumbs />)
    const expanded = visibleLabels()
    expect(expanded).toEqual(['', 'schemas', 'a', 'b', 'c', 'd', 'e', 'f'])

    // The fit cannot feed back into its own inputs: the root's width is
    // contained, and the probe layer renders the whole trail whatever gets
    // chosen. So a second pass at the same width has to land in the same place.
    rerender(<Breadcrumbs />)
    expect(visibleLabels()).toEqual(expanded)
  })

  it('measures both the row and the probe layer', async () => {
    const observe = vi.spyOn(ResizeObserver.prototype, 'observe')
    render(<Breadcrumbs />)

    // The inverse of the equivalent assertion in `PageActions.test.tsx`, which
    // pins that component to CSS. Crumb labels are runtime text - project
    // names, entry ids - so a container query can ask how wide the row is but
    // not whether this particular trail fits. The row is watched because the
    // main menu collapsing changes its width with no viewport change; the layer
    // because an async project name changes a crumb's width with no re-render.
    await waitFor(() => {
      const targets = observe.mock.calls.map((call) => call[0])
      expect(targets).toContain(screen.getByTestId('breadcrumbs'))
      expect(targets).toContain(screen.getByTestId('breadcrumbs-probes'))
    })
  })

  it('renders an async crumb label once despite the doubled mount', async () => {
    router.pathname = '/projects/abc/entries'
    api.graph.mockResolvedValue({
      uploads: {abc: {upload_id: 'abc', upload_name: 'My project'}},
    })

    render(<Breadcrumbs />)

    expect(await within(nav()).findByText('My project')).toBeInTheDocument()
    // Mounted in the row and in the probe layer, but both subscribe to one
    // query, so the doubled mount costs no extra request.
    expect(api.graph).toHaveBeenCalledTimes(1)
  })

  it.each([
    {width: 800, description: 'stands in for the hidden main menu logo'},
    {width: 1400, description: 'defers to the main menu logo'},
  ])('shows the home crumb that $description', ({width}) => {
    window.matchMedia = vi.fn(createMatchMedia(width))
    stubWidths({root: 2000, crumb: 100, separator: 10, ellipsis: 50})

    render(<Breadcrumbs />)

    // Deliberately viewport-driven while the crumb count is container-driven:
    // hiding the main menu makes this container wider, so no container
    // threshold could stand in for it without inverting the swap.
    const logo = within(nav()).queryByAltText('nomad homepage')
    expect(Boolean(logo)).toBe(width === 800)
  })
})
