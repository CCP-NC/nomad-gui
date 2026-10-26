import {AnyRoute, Outlet, useMatches, useRouter} from '@tanstack/react-router'
import {PropsWithChildren, useEffect, useRef, useState} from 'react'

import {Freeze} from './Freeze'

/**
 * Maximum number of keep-alive route instances retained at once, including
 * the active one. Each retained instance keeps its full DOM alive (plots,
 * tables), so this should stay small.
 */
const MAX_KEEP_ALIVE_ENTRIES = 3

interface ChildMatch {
  key: string
  /** Whether the route has a cache slot, see {@link keepAliveSlots}. */
  keepAlive: boolean
  /** Whether leaving the route now would keep it alive. */
  retain: boolean
  hasError: boolean
}

interface CacheEntry {
  key: string
  lastActive: number
}

const slotsByRouter = new WeakMap<object, Set<string>>()

/**
 * The ids of the top-level routes that render through a keep-alive cache
 * slot: those that opt in themselves or have a descendant route that does.
 */
function keepAliveSlots(router: {routesById: object}) {
  let slots = slotsByRouter.get(router)
  if (!slots) {
    slots = new Set()
    for (const route of Object.values(router.routesById) as AnyRoute[]) {
      if (route.isRoot || !route.options.staticData?.keepAlive) continue
      let topLevel = route
      while (topLevel.parentRoute && !topLevel.parentRoute.isRoot) {
        topLevel = topLevel.parentRoute
      }
      slots.add(topLevel.id)
    }
    slotsByRouter.set(router, slots)
  }
  return slots
}

/**
 * Drop-in replacement for the root `<Outlet />` that keeps opted-in route
 * components mounted after navigating away, so that returning to them
 * preserves all component state and DOM instead of re-rendering from
 * scratch. Routes opt in with `staticData: {keepAlive: true}`; by default
 * routes are not kept alive and behave exactly as with a plain outlet.
 *
 * Inactive keep-alive routes are wrapped in {@link Freeze}: they stay
 * mounted but hidden and never re-render while their route is unmatched
 * (a hidden re-render would resolve router hooks against the wrong match).
 * When the user navigates back, the route resolves to the same cache entry,
 * so the outlet reconciles the same component tree in place and state
 * survives.
 *
 * Keep-alive can also be set on a nested route (e.g. the entries tab of the
 * project page). Its top-level ancestor then renders through a cache slot,
 * but is only kept alive when left while the opted-in route is active; left
 * from any other child route, it unmounts as with a plain outlet. Caching
 * always happens at the top-level match, as only the root outlet survives
 * navigations to routes outside the layout. Navigation between the layout's
 * own children happens inside the live subtree and behaves as usual.
 *
 * Cache entries are keyed by routeId + pathname rather than match id:
 * match ids also contain a hash of `loaderDeps`, which would fragment the
 * cache per search value for routes with search-derived `loaderDeps`.
 */
export default function KeepAliveOutlet() {
  'use no memo'
  const slots = keepAliveSlots(useRouter())

  // The match this outlet renders: matches[0] is the root match, matches[1]
  // its direct child. All top-level routes are direct children of the root
  // route, so this is always the correct slot.
  const child = useMatches({
    select: (matches): ChildMatch | undefined => {
      const match = matches[1]
      return match
        ? {
            key: `${match.routeId}|${match.pathname}`,
            keepAlive: slots.has(match.routeId),
            retain: matches
              .slice(1)
              .some((descendant) => !!descendant.staticData.keepAlive),
            hasError: match.status === 'error',
          }
        : undefined
    },
    structuralSharing: true,
  })

  const [entries, setEntries] = useState<CacheEntry[]>([])
  const [prevChild, setPrevChild] = useState<ChildMatch | undefined>()

  // "Adjust state during render" pattern: update the cache synchronously when
  // the active match changes, so the new route and the cache entries commit
  // together. Guarded by the inequality checks, so it is idempotent.
  if (child !== prevChild) {
    const departing = child?.key !== prevChild?.key ? prevChild : undefined
    setPrevChild(child)
    if (departing !== undefined || (child?.keepAlive && !prevChild)) {
      setEntries((prev) => {
        // A route left from a child that does not opt in is not kept alive,
        // and an errored route must not be revived: drop it so that returning
        // to it remounts (and retries) from scratch.
        let next =
          departing && (departing.hasError || !departing.retain)
            ? prev.filter((entry) => entry.key !== departing.key)
            : prev
        if (!child?.keepAlive) {
          return next
        }
        const now = Date.now()
        next = next.some((entry) => entry.key === child.key)
          ? next.map((entry) =>
              entry.key === child.key ? {...entry, lastActive: now} : entry,
            )
          : [...next, {key: child.key, lastActive: now}]
        while (next.length > MAX_KEEP_ALIVE_ENTRIES) {
          const lru = next
            .filter((entry) => entry.key !== child.key)
            .reduce((a, b) => (a.lastActive <= b.lastActive ? a : b))
          next = next.filter((entry) => entry.key !== lru.key)
        }
        return next
      })
    }
  }

  return (
    <>
      {entries.map((entry) => (
        <KeepAliveEntry key={entry.key} active={entry.key === child?.key}>
          <Outlet />
        </KeepAliveEntry>
      ))}
      {(!child || !child.keepAlive) && (
        // Non-keep-alive routes render through a single constant slot, which
        // reproduces the reconciliation behavior of a plain root outlet. This
        // also covers the case where there is no child match at all: an
        // unmatched path resolves to the root match alone, and the outlet is
        // what renders the router's not-found component.
        <Outlet key='__default__' />
      )}
    </>
  )
}

interface KeepAliveEntryProps {
  active: boolean
}

function KeepAliveEntry({
  active,
  children,
}: PropsWithChildren<KeepAliveEntryProps>) {
  'use no memo'
  const wrapperRef = useRef<HTMLDivElement>(null)
  const scrollPositions = useRef(
    new Map<Element, {top: number; left: number}>(),
  )
  // Entries always mount as the active route.
  const wasActive = useRef(true)

  // Record scroll positions of scrolled descendants continuously: hiding via
  // display:none resets scrollTop, so the live DOM cannot be used as the
  // source of truth for restoring on re-activation.
  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    const onScroll = (event: Event) => {
      const target = event.target
      if (target instanceof Element) {
        scrollPositions.current.set(target, {
          top: target.scrollTop,
          left: target.scrollLeft,
        })
      }
    }
    wrapper.addEventListener('scroll', onScroll, true)
    return () => wrapper.removeEventListener('scroll', onScroll, true)
  }, [])

  useEffect(() => {
    if (active && !wasActive.current) {
      // Size-listening libraries (react-grid-layout, plotly) measured a
      // display:none box while hidden; nudge them to re-measure.
      window.dispatchEvent(new Event('resize'))
      // Passive effect + rAF on purpose: this runs after the router's own
      // scroll restoration (which fires in a layout effect), so the
      // keep-alive restore wins for this subtree.
      requestAnimationFrame(() => {
        for (const [element, position] of scrollPositions.current) {
          if (element.isConnected) {
            element.scrollTop = position.top
            element.scrollLeft = position.left
          } else {
            scrollPositions.current.delete(element)
          }
        }
      })
    }
    wasActive.current = active
  }, [active])

  // display:contents keeps this wrapper out of layout (the page's
  // height:100% chain is unaffected) while still providing a DOM node for
  // the capture-phase scroll listener. React toggles display on the
  // content's own host nodes when freezing, not on this wrapper.
  return (
    <div ref={wrapperRef} style={{display: 'contents'}}>
      <Freeze freeze={!active}>{children}</Freeze>
    </div>
  )
}
