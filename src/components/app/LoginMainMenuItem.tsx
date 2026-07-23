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
import {useNavigate, useRouter} from '@tanstack/react-router'
import React, {useCallback, useMemo, useRef, useState} from 'react'
import {hasAuthParams} from 'react-oidc-context'

import useAuth from '../../hooks/useAuth'
import {getGuiUrls} from '../../utils/guiUrls'
import {LoginIcon, LogoutIcon, ProfileIcon, SettingsIcon, StyleIcon} from '../misc/icons'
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
  const navigate = useNavigate()
  const router = useRouter()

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
                    onClick={() =>
                      navigate({
                        to: '/users/$userId',
                        params: {userId: user?.profile.sub ?? 'me'},
                      })
                    }
                  >
                    <ListItemIcon>
                      <ProfileIcon fontSize='small' />
                    </ListItemIcon>
                    <ListItemText>Profile</ListItemText>
                  </MenuItem>
                  <MenuItem onClick={() => navigate({to: '/settings'})}>
                    <ListItemIcon>
                      <SettingsIcon fontSize='small' />
                    </ListItemIcon>
                    <ListItemText>Settings</ListItemText>
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      document.cookie =
                        'nomad_gui_pref=v1; path=/; max-age=31536000; SameSite=Lax'
                      const {v1Base} = getGuiUrls(router)
                      window.location.href = v1Base
                    }}
                  >
                    <ListItemIcon>
                      <StyleIcon fontSize='small' />
                    </ListItemIcon>
                    <ListItemText>Switch to Classic GUI</ListItemText>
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
