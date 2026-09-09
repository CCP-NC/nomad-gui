import {useEffect, useRef, useState} from 'react'

export interface DelayedLoadingOptions {
  /**
   * Delay in milliseconds before showing the indicator after loading becomes true.
   * Default is 100ms.
   */
  delayMs?: number
  /**
   * Minimum duration in milliseconds the indicator remains visible once shown.
   * Prevents rapid flashing if the operation completes shortly after the indicator appears.
   * Default is 300ms.
   */
  minDurationMs?: number
}

export function useDelayedLoading(
  loading: boolean,
  options?: DelayedLoadingOptions,
): boolean {
  const delayMs = options?.delayMs ?? 100
  const minDurationMs = options?.minDurationMs ?? 300

  const [visible, setVisible] = useState(false)
  const visibleSinceRef = useRef<number | null>(null)

  useEffect(() => {
    let showTimer: ReturnType<typeof setTimeout> | undefined
    let hideTimer: ReturnType<typeof setTimeout> | undefined

    if (loading) {
      if (!visible) {
        showTimer = setTimeout(
          () => {
            visibleSinceRef.current = Date.now()
            setVisible(true)
          },
          Math.max(0, delayMs),
        )
      }
    } else if (visible) {
      const elapsed = visibleSinceRef.current
        ? Date.now() - visibleSinceRef.current
        : minDurationMs
      const remaining = Math.max(0, minDurationMs - elapsed)

      if (remaining === 0) {
        visibleSinceRef.current = null
        setVisible(false)
      } else {
        hideTimer = setTimeout(() => {
          visibleSinceRef.current = null
          setVisible(false)
        }, remaining)
      }
    }

    // Clear timers on re-run and unmount so a pending show cannot fire after
    // loading ends, and a pending hide cannot fire if loading starts again.
    return () => {
      if (showTimer !== undefined) {
        clearTimeout(showTimer)
      }
      if (hideTimer !== undefined) {
        clearTimeout(hideTimer)
      }
    }
  }, [loading, visible, delayMs, minDurationMs])

  // No delay means the indicator should appear with `loading`, not on a
  // follow-up render after an effect.
  return visible || (loading && delayMs <= 0)
}

export default useDelayedLoading
