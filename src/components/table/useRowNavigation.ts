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
  onKeyDown: (event: React.KeyboardEvent) => void
}

export type RowNavigationFactory = (link: RowLink) => RowNavigationProps

const interactiveChildSelector =
  'a,button,input,select,textarea,[contenteditable="true"],[role="button"],[role="link"]'

export function isInteractiveRowChild(event: React.SyntheticEvent): boolean {
  if (!(event.target instanceof Element)) return false

  const interactiveTarget = event.target.closest(interactiveChildSelector)
  return interactiveTarget !== null && interactiveTarget !== event.currentTarget
}

/**
 * Returns a factory that converts a TanStack Router `NavigateOptions` into
 * handlers for a clickable row. Plain left-click and Enter navigate in-app;
 * ctrl/cmd/shift+click and middle-click open the target in a new tab via the
 * resolved router href so the browser's modifier semantics are preserved (the
 * underlying `<tr>` is not a real `<a>` so we have to do this ourselves).
 */
export function useRowNavigation(): RowNavigationFactory {
  const router = useRouter()
  const navigate = useNavigate()

  return useCallback(
    (link: RowLink) => ({
      onClick: (event: React.MouseEvent) => {
        if (event.button !== 0) return
        if (isInteractiveRowChild(event)) return
        if (event.ctrlKey || event.metaKey || event.shiftKey) {
          const {href} = router.buildLocation(link)
          window.open(href, '_blank', 'noopener,noreferrer')
          return
        }
        navigate(link)
      },
      onAuxClick: (event: React.MouseEvent) => {
        if (event.button !== 1) return
        if (isInteractiveRowChild(event)) return
        const {href} = router.buildLocation(link)
        window.open(href, '_blank', 'noopener,noreferrer')
        event.preventDefault()
      },
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key !== 'Enter' || event.target !== event.currentTarget) {
          return
        }
        event.preventDefault()
        navigate(link)
      },
    }),
    [router, navigate],
  )
}
