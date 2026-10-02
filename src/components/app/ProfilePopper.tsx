import {
  Box,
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
import React, {useCallback, useMemo} from 'react'

import useAuth from '../../hooks/useAuth'
import {getGuiUrls} from '../../utils/guiUrls'
import {LogoutIcon, ProfileIcon, SettingsIcon, StyleIcon} from '../misc/icons'
import {ThemeSelector} from '../theme/ThemeSelector'

export interface ProfilePopperProps {
  open: boolean
  anchorEl: HTMLElement | null
  onClose: () => void
}

/**
 * The account menu shown when the profile button in the app bar is pressed.
 *
 * Purely presentational with respect to its visibility: the open state and the
 * anchor are owned by the caller, see `useProfilePopper`.
 */
export function ProfilePopper({open, anchorEl, onClose}: ProfilePopperProps) {
  const {signoutRedirect, user} = useAuth()
  const navigate = useNavigate()
  const router = useRouter()

  const handleClickAway = useCallback(
    (event: Event | React.SyntheticEvent) => {
      // Clicks on the button itself are handled by the button: it toggles the
      // popper, and closing here first would immediately reopen it.
      if (anchorEl && anchorEl.contains(event.target as HTMLElement)) {
        return
      }

      onClose()
    },
    [anchorEl, onClose],
  )

  const handleProfileClick = useCallback(() => {
    onClose()
    navigate({
      to: '/users/$userId',
      params: {userId: user?.profile.sub ?? 'me'},
    })
  }, [navigate, onClose, user])

  const handleSettingsClick = useCallback(() => {
    onClose()
    navigate({to: '/settings'})
  }, [navigate, onClose])

  const handleClassicGuiClick = useCallback(() => {
    onClose()
    document.cookie =
      'nomad_gui_pref=v1; path=/; max-age=31536000; SameSite=Lax'
    const {v1Base} = getGuiUrls(router)
    window.location.href = v1Base
  }, [onClose, router])

  const handleLogoutClick = useCallback(() => {
    onClose()
    signoutRedirect({
      redirectMethod: 'replace',
      post_logout_redirect_uri: window.location.toString(),
    })
  }, [onClose, signoutRedirect])

  const userHandle = useMemo(() => {
    if (!user) {
      return null
    }

    if (user.profile.preferred_username) {
      return user.profile.preferred_username
    }
  }, [user])

  return (
    <Popper
      open={open}
      anchorEl={anchorEl}
      role={undefined}
      placement='bottom-end'
      transition
      sx={{zIndex: (theme) => theme.zIndex.drawer}}
    >
      {({TransitionProps}) => (
        <Grow
          {...TransitionProps}
          style={{
            transformOrigin: 'right top',
          }}
        >
          <Paper>
            <ClickAwayListener onClickAway={handleClickAway}>
              <MenuList autoFocusItem={open}>
                <MenuItem
                  disabled
                  // Disabled only to be non-interactive; MUI's fade fails AA
                  sx={{
                    color: 'text.secondary',
                    '&.Mui-disabled': {opacity: 1},
                  }}
                >
                  <ListItemText>
                    You are logged in as{' '}
                    <Box component='span' sx={{fontWeight: 700}}>
                      {userHandle}
                    </Box>
                  </ListItemText>
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleProfileClick}>
                  <ListItemIcon>
                    <ProfileIcon fontSize='small' />
                  </ListItemIcon>
                  <ListItemText>Profile</ListItemText>
                </MenuItem>
                <MenuItem onClick={handleSettingsClick}>
                  <ListItemIcon>
                    <SettingsIcon fontSize='small' />
                  </ListItemIcon>
                  <ListItemText>Settings</ListItemText>
                </MenuItem>
                <MenuItem onClick={handleClassicGuiClick}>
                  <ListItemIcon>
                    <StyleIcon fontSize='small' />
                  </ListItemIcon>
                  <ListItemText>Switch to Classic GUI</ListItemText>
                </MenuItem>
                <Box
                  sx={{
                    width: '100',
                    display: 'flex',
                    justifyContent: 'center',
                    py: 1,
                    px: 2,
                  }}
                >
                  {/* The popper stays open on purpose: the theme change is
                  immediate and users typically want to see it before
                  dismissing the menu. */}
                  <ThemeSelector />
                </Box>
                <Divider sx={{mx: 1, my: 1}} />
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
  )
}

export default ProfilePopper
