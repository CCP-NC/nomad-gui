import {useEffect} from 'react'

import {
  collectSections,
  getActiveMetainfo,
  getActiveMetainfoStamp,
} from '../utils/metainfo'

const maxAttempts = 4

/**
 * The data section does not ask for inheriting sections, so the first
 * subsection click would otherwise walk every installed package. Build that
 * list after the entry page has painted. Definition fetches and schema-scope
 * changes clear that list, so repeat the idle build until the metainfo
 * stamp stays still.
 */
export function useWarmCollectedSections(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return

    let cancelled = false
    let idleId = 0
    let attempts = 0

    const schedule = () => {
      if (cancelled || attempts >= maxAttempts) return
      attempts += 1
      const stamp = getActiveMetainfoStamp()
      const warmCollectedSections = () => {
        collectSections(getActiveMetainfo())
        if (cancelled) return
        if (getActiveMetainfoStamp() !== stamp) schedule()
      }
      if (typeof window.requestIdleCallback !== 'function') {
        idleId = window.setTimeout(warmCollectedSections, 0)
        return
      }
      idleId = window.requestIdleCallback(warmCollectedSections, {
        timeout: 1000,
      })
    }

    schedule()
    return () => {
      cancelled = true
      if (typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId)
      }
      window.clearTimeout(idleId)
    }
  }, [enabled])
}
