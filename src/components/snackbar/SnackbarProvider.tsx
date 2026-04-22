import {ReactNode, useCallback, useRef, useState} from 'react'

import SnackbarContext, {
  DismissSnackbarFunc,
  ShowSnackbarFunc,
  SnackbarItem,
} from './SnackbarContext'

let snackbarIdCounter = 0
const generateId = () => `snackbar-${++snackbarIdCounter}`

const DEFAULT_MAX_SNACKBARS = 5

type SnackbarProviderProps = {
  children: ReactNode
  maxSnackbars?: number
}

export const SnackbarProvider = ({
  children,
  maxSnackbars = DEFAULT_MAX_SNACKBARS,
}: SnackbarProviderProps) => {
  const [snackbars, setSnackbars] = useState<SnackbarItem[]>([])
  const timeoutsRef = useRef<Map<string, NodeJS.Timeout>>(new Map())

  const dismissSnackbar: DismissSnackbarFunc = useCallback((id: string) => {
    // Clear any existing timeout for this snackbar
    const existingTimeout = timeoutsRef.current.get(id)
    if (existingTimeout) {
      clearTimeout(existingTimeout)
      timeoutsRef.current.delete(id)
    }
    setSnackbars((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const showSnackbar: ShowSnackbarFunc = useCallback(
    (message: ReactNode, options = {}) => {
      const id = generateId()
      const duration = options.duration ?? 5000

      const newSnackbar: SnackbarItem = {
        id,
        message,
        variant: options.variant ?? 'info',
        duration,
      }

      setSnackbars((prev) => {
        const updated = [...prev, newSnackbar]
        // Remove oldest snackbars if we exceed the maximum
        if (updated.length > maxSnackbars) {
          const toRemove = updated.slice(0, updated.length - maxSnackbars)
          // Clean up timeouts for removed snackbars
          toRemove.forEach((s) => {
            const timeout = timeoutsRef.current.get(s.id)
            if (timeout) {
              clearTimeout(timeout)
              timeoutsRef.current.delete(s.id)
            }
          })
          return updated.slice(-maxSnackbars)
        }
        return updated
      })

      // Set up auto-dismiss if duration is set (0 or null means no auto-dismiss)
      if (duration > 0) {
        const timeout = setTimeout(() => {
          dismissSnackbar(id)
        }, duration)
        timeoutsRef.current.set(id, timeout)
      }

      return id
    },
    [dismissSnackbar, maxSnackbars],
  )

  const showError = useCallback(
    (error: unknown) => {
      let message = 'An unknown error occurred.'
      if (error instanceof Error) {
        message = error.message
      } else if (typeof error === 'string') {
        message = error
      }
      return showSnackbar(message, {variant: 'error'})
    },
    [showSnackbar],
  )

  return (
    <SnackbarContext.Provider
      value={{showSnackbar, dismissSnackbar, snackbars, showError}}
    >
      {children}
    </SnackbarContext.Provider>
  )
}
export default SnackbarProvider
