import {Avatar, Button, IconButton} from '@mui/material'
import {Theme} from '@mui/material/styles'
import {MouseEvent} from 'react'
import {hasAuthParams} from 'react-oidc-context'

import useAuth from '../../hooks/useAuth'
import {ProfileIcon} from '../misc/icons'
import {useProfilePopper} from './useProfilePopper'

/** Diameter of the avatar, matching the size of the other app bar icons. */
const AVATAR_SIZE = 28

/**
 * The account button of the app bar: a sign in button that starts the sign in
 * flow when logged out, and once logged in an avatar with the initial of the
 * user that opens the account menu.
 */
export function ProfileButton() {
  const {signinRedirect, isAuthenticated, isLoading, user, activeNavigator} =
    useAuth()
  const {open, close, isOpen, popper} = useProfilePopper()

  if (!isAuthenticated) {
    const handleClick = () => {
      if (!hasAuthParams() && !activeNavigator) {
        signinRedirect({
          redirectMethod: 'replace',
          redirect_uri: window.location.toString(),
        })
      }
    }

    return (
      <Button
        size='small'
        variant='contained'
        onClick={handleClick}
        disabled={isLoading}
        aria-label='Login'
      >
        Sign in
      </Button>
    )
  }

  const name =
    user?.profile.given_name ??
    user?.profile.name ??
    user?.profile.preferred_username ??
    ''
  const initial = name.trim().charAt(0).toUpperCase()

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isOpen) {
      close()
    } else {
      open(event.currentTarget)
    }
  }

  return (
    <>
      <IconButton
        size='small'
        onClick={handleClick}
        disabled={isLoading}
        aria-label='Profile'
      >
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
      </IconButton>
      {popper}
    </>
  )
}

export default ProfileButton
