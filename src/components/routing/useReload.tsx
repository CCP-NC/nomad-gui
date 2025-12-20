import {useRouter} from '@tanstack/react-router'
import {useCallback} from 'react'

/**
 * Hook to reload the current route.
 */
export function useReload() {
  const router = useRouter()

  const reload = useCallback(() => {
    router.invalidate()
  }, [router])

  return reload
}
