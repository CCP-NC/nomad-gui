import {Fragment, PropsWithChildren, ReactNode, Suspense, useRef} from 'react'

interface SuspenderCache {
  promise?: Promise<void>
  resolve?: () => void
}

interface SuspenderProps {
  freeze: boolean
}

function Suspender({freeze, children}: PropsWithChildren<SuspenderProps>) {
  const cache = useRef<SuspenderCache>({}).current
  if (freeze) {
    if (!cache.promise) {
      cache.promise = new Promise<void>((resolve) => {
        cache.resolve = resolve
      })
    }
    // Throwing on every render attempt is what keeps the frozen subtree
    // intact: React 18 retries updates to hidden subtrees as background
    // prerenders, and each retry must abort here before it can reconcile
    // the children against new external state.
    throw cache.promise
  }
  if (cache.promise) {
    // Resolve so React re-pings any lanes that suspended on this promise.
    cache.resolve?.()
    cache.promise = undefined
    cache.resolve = undefined
  }
  return <Fragment>{children}</Fragment>
}

interface FreezeProps {
  freeze: boolean
  placeholder?: ReactNode
}

/**
 * While `freeze` is true the children stay mounted but never re-render: their
 * React state and DOM are preserved (React hides the DOM with display:none)
 * and all updates - including context-driven ones - are deferred until the
 * subtree is unfrozen.
 */
export function Freeze({
  freeze,
  placeholder = null,
  children,
}: PropsWithChildren<FreezeProps>) {
  return (
    <Suspense fallback={placeholder}>
      <Suspender freeze={freeze}>{children}</Suspender>
    </Suspense>
  )
}
