import {
  Box,
  Button,
  Divider,
  Drawer,
  generateUtilityClasses,
  useMediaQuery,
} from '@mui/material'
import {Theme, styled, useTheme} from '@mui/material/styles'
import {useRouter} from '@tanstack/react-router'
import {useEffect, useState} from 'react'

import useAuth from '../../hooks/useAuth'
import {MenuIcon} from '../misc/icons'
import {NotificationsMenu} from '../notifications/NotificationsMenu'
import {SystemNotifications} from '../notifications/SystemNotifications'
import {useSystemNotifications} from '../notifications/useSystemNotifications'
import PageContainer from '../page/PageContainer'
import Breadcrumbs from '../routing/Breadcrumbs'
import {ThemeSelector} from '../theme/ThemeSelector'
import MainMenu from './MainMenu'
import {ProfileButton} from './ProfileButton'

const classes = generateUtilityClasses('AppBar', ['root', 'navigationDrawer'])

/** Radius of the concave corner that joins the bar to the main menu. */
const CORNER_RADIUS = 16

const AppBarNavigationDrawer = styled(Drawer, {
  name: 'AppBar',
  slot: 'navigationDrawer',
})(() => ({
  '& > .MuiDrawer-paper': {
    padding: 0,
    height: '100%',
    display: 'flex',
    flexDirection: 'row',
    borderTop: 'none',
    borderBottom: 'none',
    maxWidth: '90vw',
  },
}))

/**
 * Chrome shown above every route: breadcrumbs, the notifications menu, the
 * unseen system notifications and - on small screens - the button that opens
 * the main menu in a drawer.
 *
 * Rendered by `App` next to the outlet rather than by `Page`, so that routes
 * without a page layout (router errors, not found) get the same chrome. It
 * spans the content column only; the main menu keeps the full window height
 * to its left. Its content is always full width and does not follow the
 * `maxWidth` of the page below it.
 */
export default function AppBar() {
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('lg'))
  const [navigationOpen, setNavigationOpen] = useState(false)
  const {notifications, markAsSeen} = useSystemNotifications()
  const {isAuthenticated} = useAuth()

  const handleOpenNavigation = () => setNavigationOpen(true)
  const handleCloseNavigation = () => setNavigationOpen(false)

  // Close the drawer whenever the router navigates, e.g. when a menu item is
  // activated. This also fires for links to the current location.
  const router = useRouter()
  useEffect(
    () => router.subscribe('onBeforeNavigate', () => setNavigationOpen(false)),
    [router],
  )

  return (
    <Box
      component='header'
      className={classes.root}
      sx={(theme: Theme) => ({
        position: 'relative',
        // Lifts the bar - including the corner decoration that deliberately
        // overflows downwards - above the route content, the same way the
        // formerly sticky bar inside the page did.
        zIndex: theme.zIndex.appBar,
        flexShrink: 0,
        backgroundColor: theme.palette.background.paper,
      })}
    >
      {isSmallScreen && (
        <AppBarNavigationDrawer
          className={classes.navigationDrawer}
          anchor='left'
          open={navigationOpen}
          onClose={handleCloseNavigation}
        >
          <MainMenu disableCollapse />
        </AppBarNavigationDrawer>
      )}
      {!isSmallScreen && (
        <Box
          sx={(theme: Theme) => ({
            position: 'absolute',
            bottom: `-${CORNER_RADIUS}px`,
            left: 0,
            width: `${CORNER_RADIUS}px`,
            height: `${CORNER_RADIUS}px`,
            pointerEvents: 'none',
            backgroundColor: theme.palette.background.paper,
            // Inverse (concave) corner: keeps the sliver between the square
            // top/left edges and a quarter circle centered at the bottom right.
            clipPath: `path('M 0 0 L ${CORNER_RADIUS} 0 A ${CORNER_RADIUS} ${CORNER_RADIUS} 0 0 0 0 ${CORNER_RADIUS} Z')`,
          })}
        />
      )}
      <PageContainer maxWidth='unset'>
        <Box
          sx={(theme: Theme) => ({
            display: 'flex',
            flexDirection: 'row',
            gap: theme.spacing(1),
            py: theme.spacing(1),
            minHeight: 56,
            alignItems: 'center',
            '&>.MuiIconButton-root:first-of-type': {
              marginLeft: '-6px',
            },
          })}
        >
          {isSmallScreen && (
            <Button
              data-testid='navigation-button'
              color='primary'
              size='small'
              variant='outlined'
              onClick={handleOpenNavigation}
            >
              <MenuIcon sx={{height: '28px', width: '16px'}} />
            </Button>
          )}
          <Box sx={{flexGrow: 1, minWidth: 0}}>
            <Breadcrumbs />
          </Box>
          {isAuthenticated
            ? <span data-tour-id='notifications'>
              <NotificationsMenu />
            </span>
            : <span data-tour-id='theme'>
              <ThemeSelector variant='icon' size='small' />
            </span>
          }
          <Divider orientation='vertical' sx={{height: '1rem'}} />
          <span data-tour-id='profile'>
            <ProfileButton />
          </span>
        </Box>
      </PageContainer>
      {notifications.length > 0 && (
        <Box
          sx={(theme: Theme) => ({
            position: 'fixed',
            bottom: theme.spacing(2),
            right: theme.spacing(2),
            maxWidth: `min(480px, calc(100vw - ${theme.spacing(4)}))`,
            // Below snackbars, so transient messages stay readable on top.
            zIndex: theme.zIndex.snackbar - 1,
            '& .MuiAlert-root': {boxShadow: theme.shadows[3]},
          })}
        >
          <SystemNotifications
            notifications={notifications}
            disablePlaceholder
            onMarkAsSeen={markAsSeen}
          />
        </Box>
      )}
    </Box>
  )
}
