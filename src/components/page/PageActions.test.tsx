import {ThemeProvider, createTheme} from '@mui/material/styles'
import {render, screen, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {ReactNode} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {PageActions, getLayoutRanges} from './PageActions'

// Note on coverage: jsdom parses `@container` but never evaluates it — a
// CSSContainerRule carries no `.media`, so jsdom's cascade skips it entirely
// (jsdom/living/helpers/style-rules.js), and unlike media queries there is no
// matchMedia-style shim that could fake one. So these tests exercise the base
// styles, which is exactly the no-container-query fallback: the smallest
// declared layout visible, the larger ones hidden. Verifying that a layout
// actually swaps at a threshold needs a real engine — see PageActions.stories.
const theme = createTheme()

function renderActions(ui: ReactNode) {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)
}

const layoutOf = (breakpoint: string) =>
  document.querySelector<HTMLElement>(`[data-breakpoint='${breakpoint}']`)!

/**
 * The `@container` rules targeting an element. jsdom never applies these, but
 * it does parse them into the CSSOM, so the emitted CSS can still be asserted
 * on directly — which is the only way to cover the breakpoint wiring here.
 */
function containerRulesFor(element: HTMLElement) {
  const emotionClass = Array.from(element.classList).find((name) =>
    name.startsWith('css-'),
  )
  return Array.from(document.styleSheets)
    .flatMap((sheet) => Array.from(sheet.cssRules ?? []))
    .map((rule) => rule.cssText)
    .filter(
      (css) =>
        css.startsWith('@container') && css.includes(`.${emotionClass} `),
    )
}

describe('getLayoutRanges', () => {
  it('leaves a single layout visible at every width', () => {
    expect(getLayoutRanges({xs: {}})).toEqual([{breakpoint: 'xs'}])
  })

  it('ends each layout where the next declared one begins', () => {
    expect(getLayoutRanges({xs: {}, md: {}})).toEqual([
      {breakpoint: 'xs', until: 'md'},
      {breakpoint: 'md', until: undefined},
    ])
  })

  it('collapses gaps between declared breakpoints', () => {
    // `sm` runs all the way to `xl`, mirroring the old cascade where a layout
    // applied upward until a larger one overrode it.
    expect(getLayoutRanges({xs: {}, sm: {}, xl: {}})).toEqual([
      {breakpoint: 'xs', until: 'sm'},
      {breakpoint: 'sm', until: 'xl'},
      {breakpoint: 'xl', until: undefined},
    ])
  })

  it('ignores undeclared breakpoints', () => {
    expect(getLayoutRanges({xs: undefined, md: {}})).toEqual([
      {breakpoint: 'md', until: undefined},
    ])
  })

  it('returns nothing when no layout is declared', () => {
    expect(getLayoutRanges({})).toEqual([])
  })
})

describe('PageActions', () => {
  it('establishes a named query container on the measured element', () => {
    renderActions(<PageActions xs={{right: <button>Create</button>}} />)

    // The container the layouts below are queried against. `inline-size` also
    // contains the width, so the chosen layout cannot change the width that
    // chose it.
    expect(screen.getByTestId('page-actions')).toHaveStyle({
      containerType: 'inline-size',
      containerName: 'page-actions',
    })
  })

  it('mounts every declared layout', () => {
    renderActions(
      <PageActions
        xs={{right: <button>Small</button>}}
        md={{right: <button>Large</button>}}
      />,
    )

    // Both are in the DOM: CSS decides which one shows. This is the tradeoff
    // of resolving in CSS, and the reason slot content has to tolerate being
    // instantiated once per declared breakpoint.
    expect(screen.getByText('Small')).toBeInTheDocument()
    expect(screen.getByText('Large')).toBeInTheDocument()
  })

  it('falls back to the smallest declared layout without container queries', () => {
    renderActions(
      <PageActions
        xs={{right: <button>Small</button>}}
        md={{right: <button>Large</button>}}
      />,
    )

    expect(screen.getByText('Small')).toBeVisible()
    expect(screen.getByText('Large')).not.toBeVisible()
  })

  it('falls back to the smallest declared layout even when it is not xs', () => {
    renderActions(
      <PageActions
        md={{right: <button>Medium</button>}}
        xl={{right: <button>Huge</button>}}
      />,
    )

    expect(screen.getByText('Medium')).toBeVisible()
    expect(screen.getByText('Huge')).not.toBeVisible()
  })

  it('swaps the layouts at the declared breakpoint', () => {
    renderActions(
      <PageActions
        xs={{right: <button>Small</button>}}
        md={{right: <button>Large</button>}}
      />,
    )

    const at = `@container page-actions (min-width:${theme.breakpoints.values.md}px)`

    // `xs` has to stop where `md` starts, or it would stay visible underneath.
    const [xsRule] = containerRulesFor(layoutOf('xs'))
    expect(xsRule).toContain(at)
    expect(xsRule).toContain('display: none')

    const [mdRule] = containerRulesFor(layoutOf('md'))
    expect(mdRule).toContain(at)
    expect(mdRule).toContain('display: contents')
  })

  it('keeps the slots as flex children of the row', () => {
    renderActions(<PageActions xs={{right: <button>Create</button>}} />)

    // `display: contents` drops the wrapper's box so the full-width row and
    // the spacer still lay out against the root.
    expect(layoutOf('xs')).toHaveStyle({display: 'contents'})
  })

  it('leaves the largest declared layout open-ended', () => {
    renderActions(
      <PageActions
        xs={{right: <button>Small</button>}}
        md={{right: <button>Large</button>}}
      />,
    )

    // Nothing hides `md` again, so it covers everything above its threshold.
    expect(containerRulesFor(layoutOf('md'))).toHaveLength(1)
  })

  it('renders the title once, outside the per-breakpoint layouts', () => {
    renderActions(
      <PageActions
        title='Files'
        xs={{right: <button>Small</button>}}
        md={{right: <button>Large</button>}}
      />,
    )

    expect(screen.getByRole('heading', {name: 'Files'})).toBeInTheDocument()
    expect(within(layoutOf('xs')!).queryByText('Files')).not.toBeInTheDocument()
  })

  it('opens the overflow menu of the visible layout', async () => {
    const user = userEvent.setup()

    renderActions(<PageActions xs={{menu: <li>Download all</li>}} />)

    expect(screen.queryByText('Download all')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', {name: 'More actions'}))
    expect(screen.getByText('Download all')).toBeInTheDocument()
  })

  it('gives each layout its own menu state', async () => {
    const user = userEvent.setup()

    renderActions(
      <PageActions
        xs={{menu: <li>Small menu</li>}}
        md={{menu: <li>Large menu</li>}}
      />,
    )

    // A shared anchor would let the hidden layout's button open the visible
    // layout's menu, so each layout renders its own trigger and its own Menu.
    expect(
      screen.getAllByRole('button', {name: 'More actions', hidden: true}),
    ).toHaveLength(2)
    // Only the visible layout's trigger is reachable: role queries drop the
    // hidden layout, which is why mounting both does not break consumers that
    // query by role.
    expect(screen.getAllByRole('button', {name: 'More actions'})).toHaveLength(
      1,
    )

    await user.click(screen.getByRole('button', {name: 'More actions'}))
    expect(screen.getByText('Small menu')).toBeInTheDocument()
    expect(screen.queryByText('Large menu')).not.toBeInTheDocument()
  })

  it('does not measure with a ResizeObserver', () => {
    const observe = vi.spyOn(ResizeObserver.prototype, 'observe')

    renderActions(<PageActions xs={{right: <button>Create</button>}} />)

    // The breakpoint is resolved by the browser, not by JS. Reintroducing a
    // measurement would bring back the first-paint flash and the unmount on
    // resize that this component was moved off.
    expect(observe).not.toHaveBeenCalled()
  })

  it('renders an info icon with tooltip when a subtitle is provided', async () => {
    const user = userEvent.setup()
    renderActions(
      <PageActions
        title='Entry Overview'
        subtitle='Overview of this entry'
      />,
    )

    const infoIcon = screen.getByLabelText('Description')
    expect(infoIcon).toBeInTheDocument()
    await user.hover(infoIcon)
    expect(await screen.findByText('Overview of this entry')).toBeInTheDocument()
  })
})
