import {Box, Skeleton} from '@mui/material'
import {PropsWithChildren, useEffect, useRef, useState} from 'react'

const rootMargin = '200px 0px'

function shouldMountImmediately() {
  if (
    typeof window === 'undefined' ||
    typeof IntersectionObserver === 'undefined'
  ) {
    return true
  }

  return window.matchMedia?.('print').matches ?? false
}

/**
 * Keeps a layout item's allocated space while deferring expensive visualizations
 * until they are close enough to become visible.
 */
export default function LazyLayoutItem({children}: PropsWithChildren) {
  const ref = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(shouldMountImmediately)

  useEffect(() => {
    if (mounted) return

    const mount = () => setMounted(true)
    const mediaQuery = window.matchMedia?.('print')
    const legacyMediaQuery = mediaQuery as
      | (MediaQueryList & {
          addListener?: (listener: (event: MediaQueryListEvent) => void) => void
          removeListener?: (
            listener: (event: MediaQueryListEvent) => void,
          ) => void
        })
      | undefined
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) mount()
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          mount()
          observer.disconnect()
        }
      },
      {rootMargin},
    )

    if (ref.current) observer.observe(ref.current)
    window.addEventListener('beforeprint', mount)
    if (mediaQuery?.addEventListener) {
      mediaQuery.addEventListener('change', handleMediaChange)
    } else {
      legacyMediaQuery?.addListener?.(handleMediaChange)
    }

    return () => {
      observer.disconnect()
      window.removeEventListener('beforeprint', mount)
      if (mediaQuery?.removeEventListener) {
        mediaQuery.removeEventListener('change', handleMediaChange)
      } else {
        legacyMediaQuery?.removeListener?.(handleMediaChange)
      }
    }
  }, [mounted])

  return (
    <Box
      ref={ref}
      data-testid='lazy-layout-item'
      aria-busy={!mounted}
      sx={{height: '100%', minHeight: 0, width: '100%'}}
    >
      {mounted ? children : <Skeleton variant='rounded' height='100%' />}
    </Box>
  )
}
