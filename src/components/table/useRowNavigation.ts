import {
  NavigateOptions,
  RegisteredRouter,
  useNavigate,
  useRouter,
} from '@tanstack/react-router'
import React, {useCallback} from 'react'

/**
 * Loosened `NavigateOptions` used by row links. The default `NavigateOptions`
 * fixes `TTo` to `'.'`, which makes it impossible to pass a dynamic path
 * string returned from data (e.g. an entity id). Widening `TTo` to `string`
 * lets callers return any path the router accepts at runtime, mirroring how
 * `useNavigate()` infers `TTo` at the call site.
 */
export type RowLink = NavigateOptions<RegisteredRouter, string, string>

export type RowNavigationProps = {
  onClick: (event: React.MouseEvent) => void
  onAuxClick: (event: React.MouseEvent) => void
}

export type RowNavigationFactory = (link: RowLink) => RowNavigationProps

/**
 * Returns a factory that converts a TanStack Router `NavigateOptions` into
 * `onClick` / `onAuxClick` handlers for a clickable row. Plain left-click
 * navigates in-app; ctrl/cmd/shift+click and middle-click open the target in
 * a new tab via the resolved router href so the browser's modifier semantics
 * are preserved (the underlying `<tr>` is not a real `<a>` so we have to do
 * this ourselves).
 */
export function useRowNavigation(): RowNavigationFactory {
  const router = useRouter()
  const navigate = useNavigate()

  return useCallback(
    (link: RowLink) => ({
      onClick: (event: React.MouseEvent) => {
        if (event.button !== 0) return
        if (event.ctrlKey || event.metaKey || event.shiftKey) {
          const {href} = router.buildLocation(link)
          window.open(href, '_blank', 'noopener,noreferrer')
          return
        }
        navigate(link)
      },
      onAuxClick: (event: React.MouseEvent) => {
        if (event.button !== 1) return
        const {href} = router.buildLocation(link)
        window.open(href, '_blank', 'noopener,noreferrer')
        event.preventDefault()
      },
    }),
    [router, navigate],
  )
}
