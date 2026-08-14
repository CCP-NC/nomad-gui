import {useLayoutEffect, useRef} from 'react'

/**
 * Whether a path is inside an app, i.e. `/apps/<app>` or anything below it.
 * Those pages render a menu of their own right next to the main menu; the app
 * listing at `/apps` does not.
 */
export function isAppSearchPath(pathname: string): boolean {
  const segments = pathname.split('/').filter(Boolean)
  return segments.length >= 2 && segments[0] === 'apps'
}

export type UseAutoCollapseOptions = {
  /**
   * Whether the menu should currently be collapsed automatically.
   */
  active: boolean
  /**
   * Whether the menu is collapsed at the moment.
   */
  collapsed: boolean
  /**
   * Collapses/uncollapses the menu.
   */
  setCollapsed: (collapsed: boolean) => void
  /**
   * Whether the state the menu had before collapsing is given back on the way
   * out. Off by default, which leaves the menu collapsed until it is opened
   * again by hand.
   */
  restore?: boolean
}

/**
 * Collapses the menu while `active`, and with `restore` also gives back the
 * state it had before on the way out. Only the transitions are acted on, so
 * collapsing/expanding manually while `active` keeps working.
 */
export function useAutoCollapse({
  active,
  collapsed,
  setCollapsed,
  restore = false,
}: UseAutoCollapseOptions) {
  // Only read when entering, so that toggling the menu does not re-run the
  // transition below. Kept in step before that effect runs, so that it always
  // sees the state from just before the transition.
  const collapsedRef = useRef(collapsed)
  useLayoutEffect(() => {
    collapsedRef.current = collapsed
  }, [collapsed])

  // Starts inactive rather than at `active`, so that mounting straight into an
  // app page counts as entering it.
  const wasActive = useRef(false)
  const restoreTo = useRef<boolean>()

  // A layout effect rather than a plain one: the collapsing has to land in the
  // same paint as the page it makes room for, otherwise the menu is visibly
  // rendered at its full width first and then snaps shut.
  useLayoutEffect(() => {
    // Guards against effects that re-run without an actual transition: a
    // consumer with an unstable callback changes the identity of
    // `setCollapsed`, and StrictMode invokes the effect twice on mount.
    if (active === wasActive.current) return
    wasActive.current = active
    if (active) {
      restoreTo.current = collapsedRef.current
      setCollapsed(true)
    } else if (restore && restoreTo.current !== undefined) {
      setCollapsed(restoreTo.current)
      restoreTo.current = undefined
    }
  }, [active, restore, setCollapsed])
}
