import {Button} from '@mui/material'
import {ErrorComponentProps} from '@tanstack/react-router'

import {ApiError} from '../../api/ApiProvider'
import {isBackgroundAuthError} from '../../hooks/authErrors'
import useAuth from '../../hooks/useAuth'
import ErrorMessage from '../app/ErrorMessage'
import {LockIcon} from '../misc/icons'
import RouterMessage from './RouterMessage'

export default function RouterError({
  error,
}: Pick<ErrorComponentProps, 'error'>) {
  const auth = useAuth()
  const apiError = error as ApiError

  // Authentication error (401)
  if (apiError?.statusCode === 401) {
    // Signed in but without access to the resource
    if (auth.user) {
      return (
        <RouterMessage
          title='Unauthorized'
          message='You do not have the permissions to view this resource.'
          icon={<LockIcon sx={{fontSize: '2.5rem'}} />}
        />
      )
    }

    const authError = isBackgroundAuthError(auth.error) ? undefined : auth.error

    return (
      <RouterMessage
        title='Authentication required'
        message={
          authError?.message ?? 'You need to sign in to access this resource.'
        }
        icon={<LockIcon sx={{fontSize: '2.5rem'}} />}
        action={
          <Button
            variant='contained'
            fullWidth
            onClick={() =>
              auth.signinRedirect({
                redirect_uri: window.location.href,
              })
            }
            data-testid='login-button'
          >
            Sign in
          </Button>
        }
      />
    )
  }

  // Not found (404)
  if (apiError?.statusCode === 404) {
    return (
      <RouterMessage
        title='Resource not found'
        message='Could not find the requested resource.'
        icon={<LockIcon sx={{fontSize: '2.5rem'}} />}
      />
    )
  }

  // Authorization error (403)
  if (apiError?.statusCode === 403) {
    return (
      <RouterMessage
        title='Unauthorized'
        message='You do not have the permissions to view the resource.'
        icon={<LockIcon sx={{fontSize: '2.5rem'}} />}
      />
    )
  }

  return <ErrorMessage error={error as Error} />
}
