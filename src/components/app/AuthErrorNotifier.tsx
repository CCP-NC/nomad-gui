import {useEffect, useRef} from 'react'

import {isBackgroundAuthError} from '../../hooks/authErrors'
import useAuth from '../../hooks/useAuth'
import {useSnackbar} from '../snackbar/useSnackbar'

/** Displays errors from interactive OIDC operations anywhere in the app. */
export default function AuthErrorNotifier() {
  const {error} = useAuth()
  const {showSnackbar} = useSnackbar()
  const lastError = useRef<Error>()

  useEffect(() => {
    if (!error || error === lastError.current) return
    lastError.current = error

    // Surface interactive authentication failures, not background session
    // probes or automatic token renewal failures.
    if (isBackgroundAuthError(error)) return

    showSnackbar(error.message || 'Authentication failed.', {variant: 'error'})
  }, [error, showSnackbar])

  return null
}
