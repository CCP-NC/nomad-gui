import {
  ClickAwayListener,
  Divider,
  Grow,
  ListItemIcon,
  ListItemText,
  MenuItem,
  MenuList,
  Paper,
  Popper,
} from '@mui/material'
import React, {useCallback, useMemo, useRef, useState} from 'react'
import {hasAuthParams} from 'react-oidc-context'

import config from '../../config'
import useAuth from '../../hooks/useAuth'
import {LoginIcon, LogoutIcon, ProfileIcon} from '../misc/icons'
import {MainMenuItem, MainMenuItemProps} from './MainMenu'

export function LoginMainMenuItem(props: Partial<MainMenuItemProps>) {
  const {
    signinRedirect,
    signoutRedirect,
    isAuthenticated,
    isLoading,
    user,
    activeNavigator,
  } = useAuth()

  const [menuOpen, setMenuOpen] = useState(false)
  const anchorRef = useRef<HTMLElement>(null)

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

  const handleClick = useCallback(() => {
    if (isAuthenticated) {
      setMenuOpen((prevOpen) => !prevOpen)
    } else {
      signin()
    }
  }, [setMenuOpen, isAuthenticated, signin])

  const handleLogoutClick = useCallback(() => {
    setMenuOpen(false)
    signoutRedirect({
      redirectMethod: 'replace',
      post_logout_redirect_uri: window.location.toString(),
    })
  }, [signoutRedirect, setMenuOpen])

  const handleMenuClose = (event: Event | React.SyntheticEvent) => {
    if (
      anchorRef.current &&
      anchorRef.current.contains(event.target as HTMLElement)
    ) {
      return
    }

    setMenuOpen(false)
  }

  const userHandle = useMemo(() => {
    if (!user) {
      return null
    }

    if (user.profile.preferred_username) {
      return user.profile.preferred_username
    }
  }, [user])

  return (
    <>
      <MainMenuItem
        ref={anchorRef}
        label={isAuthenticated ? 'Profile' : 'Login'}
        {...props}
        onClick={handleClick}
        disabled={isLoading}
        icon={isAuthenticated ? <ProfileIcon /> : <LoginIcon />}
      />
      <Popper
        open={menuOpen}
        anchorEl={anchorRef.current}
        role={undefined}
        placement='right-end'
        transition
        sx={{zIndex: (theme) => theme.zIndex.drawer}}
      >
        {({TransitionProps}) => (
          <Grow
            {...TransitionProps}
            style={{
              transformOrigin: 'right end',
            }}
          >
            <Paper>
              <ClickAwayListener onClickAway={handleMenuClose}>
                <MenuList autoFocusItem={menuOpen}>
                  <MenuItem disabled>
                    <ListItemText>
                      You are logged in as {userHandle}
                    </ListItemText>
                  </MenuItem>
                  <Divider />
                  <MenuItem
                    href={`${config.keycloak.public_server_url}/${config.keycloak.realm_name}/account`}
                  >
                    <ListItemIcon>
                      <ProfileIcon fontSize='small' />
                    </ListItemIcon>
                    <ListItemText>Profile</ListItemText>
                  </MenuItem>
                  <MenuItem onClick={handleLogoutClick}>
                    <ListItemIcon>
                      <LogoutIcon fontSize='small' />
                    </ListItemIcon>
                    <ListItemText>Logout</ListItemText>
                  </MenuItem>
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Grow>
        )}
      </Popper>
    </>
  )
}
