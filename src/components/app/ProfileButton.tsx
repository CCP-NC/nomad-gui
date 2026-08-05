import {Avatar, IconButton} from '@mui/material'
import {Theme} from '@mui/material/styles'
import {MouseEvent, useCallback, useMemo} from 'react'
import {hasAuthParams} from 'react-oidc-context'

import useAuth from '../../hooks/useAuth'
import {LoginIcon, ProfileIcon} from '../misc/icons'
import {useProfilePopper} from './useProfilePopper'

/** Diameter of the avatar, matching the size of the other app bar icons. */
const AVATAR_SIZE = 28

/**
 * The account button of the app bar: a login icon that starts the sign in flow
 * when logged out, and once logged in an avatar with the initial of the user
 * that opens the account menu.
 */
export function ProfileButton() {
  const {signinRedirect, isAuthenticated, isLoading, user, activeNavigator} =
    useAuth()
  const {open, close, isOpen, popper} = useProfilePopper()

  const signin = useCallback(() => {
    if (
      !hasAuthParams() &&
      !isAuthenticated &&
      !activeNavigator &&
      !isLoading
    ) {
      signinRedirect({
        redirectMethod: 'replace',
        redirect_uri: window.location.toString(),
      })
    }
  }, [activeNavigator, isAuthenticated, isLoading, signinRedirect])

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      if (!isAuthenticated) {
        signin()
      } else if (isOpen) {
        close()
      } else {
        open(event.currentTarget)
      }
    },
    [close, isAuthenticated, isOpen, open, signin],
  )

  const initial = useMemo(() => {
    const name =
      user?.profile.given_name ??
      user?.profile.name ??
      user?.profile.preferred_username ??
      ''
    return name.trim().charAt(0).toUpperCase()
  }, [user])

  return (
    <>
      <IconButton
        size='small'
        onClick={handleClick}
        disabled={isLoading}
        aria-label={isAuthenticated ? 'Profile' : 'Login'}
      >
        {isAuthenticated ? (
          <Avatar
            sx={(theme: Theme) => ({
              width: AVATAR_SIZE,
              height: AVATAR_SIZE,
              fontSize: theme.typography.body2.fontSize,
              backgroundColor: theme.status.primary.background,
              color: theme.status.primary.text,
            })}
          >
            {initial || <ProfileIcon fontSize='small' />}
          </Avatar>
        ) : (
          <LoginIcon />
        )}
      </IconButton>
      {popper}
    </>
  )
}

export default ProfileButton
