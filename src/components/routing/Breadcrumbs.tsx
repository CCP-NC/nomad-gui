import {
  Box,
  Chip,
  Link,
  Menu,
  MenuItem,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  Link as RouterLink,
  useNavigate,
  useParams,
  useRouterState,
} from '@tanstack/react-router'
import {
  Fragment,
  MouseEvent,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {useResizeDetector} from 'react-resize-detector'

import {KeyboardArrowRightIcon} from '../misc/icons'
import {BreadcrumbItem, resolveBreadcrumbs} from './breadcrumbRegistry'

/** Name of the CSS query container established by the root element. Named
 *  rather than anonymous so that a container introduced by a crumb label
 *  cannot capture queries meant for this one. */
const CONTAINER_NAME = 'breadcrumbs'

/** The home crumb and the current page. Neither is ever collapsed: home is the
 *  only escape to the root and costs about an icon, and hiding the page you are
 *  on is nonsense. */
const MIN_VISIBLE_CRUMBS = 2

const MENU_ID = 'breadcrumbs-overflow-menu'

const LIST_SX = {
  display: 'flex',
  flexDirection: 'row',
  flexWrap: 'nowrap',
  alignItems: 'center',
  listStyle: 'none',
  minWidth: 0,
  m: 0,
  p: 0,
} as const

const CRUMB_SX = {
  display: 'flex',
  alignItems: 'center',
  flexShrink: 0,
  whiteSpace: 'nowrap',
} as const

/** The current page absorbs whatever overflow is left once no further crumb can
 *  be dropped. It is never truncated *in order to* gain an ancestor - trimming
 *  what you are looking at to show more of where you came from is the wrong
 *  trade - so this applies only below `MIN_VISIBLE_CRUMBS`. */
const LAST_CRUMB_SX = {
  display: 'block',
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
} as const

/** The home crumb's box, shared by the link and by the current page on `/` so
 *  the icon does not move between the two. */
const HOME_CRUMB_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 36,
  height: 36,
  // An inline icon sits on the text baseline of the `<b>` around it, which
  // leaves descender space below it and shifts it up out of centre.
  '& svg': {display: 'block'},
} as const

/** Spacing lives *inside* the separator's box rather than on its margins, so
 *  the measured width of one separator is the complete cost of one join.
 *  Margins fall outside `getBoundingClientRect` and could only be recovered
 *  from element positions, which jsdom reports as zero - which is what makes
 *  this component's own markup measurable where `MUIBreadcrumbs` was not. */
const SEPARATOR_SX = {
  display: 'flex',
  alignItems: 'center',
  flexShrink: 0,
  px: 1,
} as const

/** Laid out but invisible, and outside the flow so it cannot shift the row. */
const PROBE_LAYER_SX = {
  position: 'absolute',
  top: 0,
  left: 0,
  // Natural widths: without this the probes would be squeezed by the container
  // and would measure whatever already fits, which is the question we are
  // asking, not the answer.
  width: 'max-content',
  // Not `display: none`, which removes the box entirely and measures zero.
  visibility: 'hidden',
  pointerEvents: 'none',
} as const

export type CrumbMetrics = {
  /** Natural rendered width of each crumb, in trail order. */
  crumbWidths: number[]
  /** Width of one separator, its spacing included. */
  separatorWidth: number
  /** Width of the ellipsis crumb. */
  ellipsisWidth: number
  /** Width the row may occupy, or undefined while it is unmeasured. */
  availableWidth?: number
}

/**
 * How many crumbs the row can show: the home crumb, the current page, and as
 * many of the ancestors nearest the current page as still fit. Those are the
 * "go up one level" targets people actually click; the distant ones are what
 * the overflow menu is for.
 */
export function getVisibleCrumbCount({
  crumbWidths,
  separatorWidth,
  ellipsisWidth,
  availableWidth,
}: CrumbMetrics): number {
  const total = crumbWidths.length

  // Unmeasured: the first render, any environment without a working
  // ResizeObserver, and jsdom, where every element is zero wide. Showing the
  // whole trail is the honest fallback - it hides nothing, and the root
  // contains its own inline size, so an overlong row is clipped rather than
  // reflowing its neighbours.
  if (availableWidth === undefined) {
    return total
  }
  if (total <= MIN_VISIBLE_CRUMBS) {
    return total
  }

  /** Width of the row showing the home crumb, the last `count - 1` crumbs and,
   *  while anything is hidden, the ellipsis between them. */
  const rowWidth = (count: number) => {
    const isCollapsed = count < total
    let width = crumbWidths[0] + (isCollapsed ? ellipsisWidth : 0)
    for (let i = total - count + 1; i < total; i++) {
      width += crumbWidths[i]
    }
    const slots = count + (isCollapsed ? 1 : 0)
    return width + (slots - 1) * separatorWidth
  }

  // Checked on its own: the full trail is the one layout that carries no
  // ellipsis, so it can be narrower than the layout one crumb below it.
  if (rowWidth(total) <= availableWidth) {
    return total
  }

  // Every count below `total` carries the ellipsis, so `rowWidth` grows
  // strictly with `count` here and the first miss ends the search. Stopping -
  // rather than skipping ahead to a narrower, older ancestor - is what keeps
  // the visible ancestors a contiguous run ending at the current page:
  // `home … x z` where z does not follow x reads as a bug, not as a shortcut.
  let visible = MIN_VISIBLE_CRUMBS
  for (let count = MIN_VISIBLE_CRUMBS + 1; count < total; count++) {
    if (rowWidth(count) > availableWidth) {
      break
    }
    visible = count
  }
  return visible
}

/**
 * Splits a trail into the crumbs shown in the row and the ones that go into the
 * overflow menu, keeping the home crumb and the current page.
 */
export function splitCrumbs<T>(
  crumbs: T[],
  visibleCount: number,
): {visible: T[]; collapsed: T[]} {
  if (visibleCount >= crumbs.length) {
    return {visible: crumbs, collapsed: []}
  }
  const from = crumbs.length - (visibleCount - 1)
  return {
    visible: [crumbs[0], ...crumbs.slice(from)],
    collapsed: crumbs.slice(1, from),
  }
}

function readCrumbMetrics(root: HTMLElement, layer: HTMLElement): CrumbMetrics {
  const widthOf = (element: Element | null) =>
    element?.getBoundingClientRect().width ?? 0
  return {
    crumbWidths: Array.from(
      layer.querySelectorAll('[data-crumb-probe]'),
      widthOf,
    ),
    separatorWidth: widthOf(layer.querySelector('[data-separator-probe]')),
    ellipsisWidth: widthOf(layer.querySelector('[data-ellipsis-probe]')),
    // A zero width means the row has not been laid out yet - the first paint,
    // and everything in jsdom - not that there is genuinely no room at all.
    availableWidth: root.getBoundingClientRect().width || undefined,
  }
}

const separatorIcon = <KeyboardArrowRightIcon fontSize='small' />

/**
 * The trail of the current location, collapsed to fit the width this component
 * actually occupies rather than the width of the window.
 *
 * The count is measured rather than resolved in CSS, which is the opposite of
 * what `PageActions` does. Crumb labels are runtime text - project names
 * fetched from the API, entry ids, archive section names - so a container query
 * can answer "how wide am I" but not "does this particular trail fit". A
 * breakpoint table would have to guess an average crumb width, which is exactly
 * what the hard-coded count it replaces was doing.
 */
export default function Breadcrumbs() {
  const theme = useTheme()
  // Deliberately the viewport, unlike everything else here: this decides
  // whether the home crumb stands in for the app logo, and only `MainMenu`'s
  // visibility - which `App` resolves with this very query - decides that.
  const showLogo = useMediaQuery(theme.breakpoints.down('lg'))
  const pathname = useRouterState({select: (s) => s.location.pathname})
  const params = useParams({strict: false}) as Record<string, string>
  const navigate = useNavigate()
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const isMenuOpen = Boolean(anchorEl)

  const breadcrumbs = useMemo(
    () => resolveBreadcrumbs(pathname, params, showLogo),
    [pathname, params, showLogo],
  )

  const rootRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const [visibleCount, setVisibleCount] = useState(breadcrumbs.length)

  const remeasure = useCallback(() => {
    const root = rootRef.current
    const layer = layerRef.current
    if (!root || !layer) {
      return
    }
    setVisibleCount(getVisibleCrumbCount(readCrumbMetrics(root, layer)))
  }, [])

  // No dependency array on purpose: a route change re-fits in the same paint as
  // the new trail, so navigating never flashes an unfitted row. It is two rect
  // reads and a linear scan, and `setVisibleCount` bails out when the count is
  // unchanged - which it always is on the second pass, because neither the
  // contained root width nor the probe widths depend on the count.
  useLayoutEffect(remeasure)

  // Two widths change without React re-rendering: the row's, when the main menu
  // collapses (no viewport change, so no media query fires), and a crumb's, when
  // an async project name replaces its skeleton or a webfont lands.
  useResizeDetector({targetRef: rootRef, onResize: remeasure})
  useResizeDetector({targetRef: layerRef, onResize: remeasure})

  const {visible, collapsed} = splitCrumbs(breadcrumbs, visibleCount)

  const handleEllipsisClick = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleMenuItemClick = (path: string) => {
    handleMenuClose()
    navigate({to: path})
  }

  const slots: Array<
    | {
        kind: 'crumb'
        key: string
        item: BreadcrumbItem
        isLast: boolean
        isHome: boolean
      }
    | {kind: 'ellipsis'; key: string}
  > = []
  visible.forEach((item, index) => {
    if (index === 1 && collapsed.length > 0) {
      slots.push({kind: 'ellipsis', key: 'ellipsis'})
    }
    slots.push({
      kind: 'crumb',
      key: `${index}-${item.path}`,
      item,
      isLast: index === visible.length - 1,
      isHome: item.path === '/',
    })
  })

  return (
    <Box
      data-testid='breadcrumbs'
      ref={rootRef}
      sx={{
        // Establishes the query container the row is fitted against.
        // `inline-size` also contains the width, so the number of crumbs that
        // gets chosen can never change the width that chose it. It has a second
        // effect worth keeping: a contained element contributes no intrinsic
        // width to the flex row above, so a long trail no longer squeezes the
        // controls on the other side of the app bar.
        containerType: 'inline-size',
        containerName: CONTAINER_NAME,
        width: '100%',
        minWidth: 0,
        // Load-bearing, and not what the containment spec's "layout
        // containment establishes a containing block" wording suggests:
        // browsers do not treat `container-type` as one for absolutely
        // positioned descendants. Without this the probe layer resolves
        // against the app bar's positioned header instead, escapes the clip
        // below - an out-of-flow box is only clipped by ancestors between it
        // and its containing block - and widens the whole page by the length
        // of the trail.
        position: 'relative',
        // Clips rather than scrolls: `hidden` would let focusing a clipped
        // crumb scroll the row sideways.
        overflow: 'clip',
      }}
    >
      <Box component='nav' aria-label='breadcrumb'>
        <Box component='ol' sx={LIST_SX}>
          {slots.map((slot, index) => (
            <Fragment key={slot.key}>
              {index > 0 && (
                <Box component='li' aria-hidden sx={SEPARATOR_SX}>
                  {separatorIcon}
                </Box>
              )}
              {slot.kind === 'ellipsis' ? (
                <Box component='li' sx={CRUMB_SX}>
                  <Chip
                    component='button'
                    clickable
                    size='small'
                    label='…'
                    aria-label={`Show ${collapsed.length} hidden breadcrumbs`}
                    aria-haspopup='menu'
                    aria-expanded={isMenuOpen}
                    aria-controls={isMenuOpen ? MENU_ID : undefined}
                    onClick={handleEllipsisClick}
                  />
                </Box>
              ) : (
                <Box
                  component='li'
                  sx={slot.isLast && !slot.isHome ? LAST_CRUMB_SX : CRUMB_SX}
                >
                  {slot.isLast ? (
                    <Box
                      component='b'
                      aria-current='page'
                      sx={slot.isHome ? HOME_CRUMB_SX : undefined}
                    >
                      {slot.item.label}
                    </Box>
                  ) : (
                    <Link
                      component={RouterLink}
                      to={slot.item.path}
                      underline='hover'
                      aria-label={slot.isHome ? 'Home' : undefined}
                      sx={
                        slot.isHome
                          ? {
                              ...HOME_CRUMB_SX,
                              display: 'inline-flex',
                              borderRadius: 1,
                              '&:focus-visible': {
                                outline: '2px solid',
                                outlineColor: 'primary.main',
                                outlineOffset: '-2px',
                              },
                            }
                          : undefined
                      }
                    >
                      <b>{slot.item.label}</b>
                    </Link>
                  )}
                </Box>
              )}
            </Fragment>
          ))}
        </Box>
      </Box>
      {/*
        The measurement layer. It must stay a *sibling* of the nav rather than a
        child: `getByText` does not filter `aria-hidden`, so probes inside the
        nav would double every crumb for anything scoping queries to it - which
        `AppBar.test.tsx` does.

        Probes are inert spans, not links, so the layer adds nothing to the
        accessibility tree and no tab stops, and `aria-hidden` alone is enough.
        It always renders the whole trail whatever the fit result, which is what
        makes the measurement independent of its own outcome.
      */}
      <Box
        data-testid='breadcrumbs-probes'
        ref={layerRef}
        aria-hidden
        sx={PROBE_LAYER_SX}
      >
        <Box sx={LIST_SX}>
          {breadcrumbs.map((item, index) => (
            <Box
              component='span'
              key={`${index}-${item.path}`}
              data-crumb-probe
              sx={CRUMB_SX}
            >
              <Box
                component='b'
                sx={item.path === '/' ? HOME_CRUMB_SX : undefined}
              >
                {item.label}
              </Box>
            </Box>
          ))}
          <Box component='span' data-separator-probe sx={SEPARATOR_SX}>
            {separatorIcon}
          </Box>
          <Box component='span' data-ellipsis-probe sx={CRUMB_SX}>
            <Chip size='small' label='…' />
          </Box>
        </Box>
      </Box>
      <Menu
        id={MENU_ID}
        anchorEl={anchorEl}
        open={isMenuOpen}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        {collapsed.map((item, index) => (
          <MenuItem key={index} onClick={() => handleMenuItemClick(item.path)}>
            {item.label}
          </MenuItem>
        ))}
      </Menu>
    </Box>
  )
}
