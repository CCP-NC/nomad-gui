import {Badge, BadgeProps, List} from '@mui/material'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import ListItem from '@mui/material/ListItem'
import ListItemButton, {ListItemButtonProps} from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import Tooltip, {TooltipProps, tooltipClasses} from '@mui/material/Tooltip'
import {CSSObject, Theme, styled} from '@mui/material/styles'
import {Link, useLocation} from '@tanstack/react-router'
import * as React from 'react'
import {useCallback} from 'react'

import config from '../../config'
import {mainMenuWidth} from '../../constants'
import {ProjectsMainMenuItem} from '../../pages/projects/ProjectsPage'
import {SxProps} from '../../utils/types'
import useDevTools from '../devTools/useDevTools'
import {useLocalStorage} from '../localStorage/useLocalStorage'
import {
  ActionsIcon,
  ApiIcon,
  AppIcon,
  DevIcon,
  GroupIcon,
  NORTHIcon,
  ProjectIcon,
  ToggleColorModeIcon,
  WebIcon,
} from '../misc/icons'
import {Logo} from '../theme/Theme'
import {LoginMainMenuItem} from './LoginMainMenuItem'

const mixin = (theme: Theme): CSSObject => ({
  background: theme.palette.primary.dark,
  border: 'none',
  overflowX: 'hidden',
  width: mainMenuWidth,
})

const MainMenuDrawer = styled(Drawer)(({theme}) => ({
  zIndex: theme.zIndex.drawer,
  width: mainMenuWidth,
  flexShrink: 0,
  whiteSpace: 'nowrap',
  boxSizing: 'border-box',
  ...mixin(theme),
  '& .MuiDrawer-paper': mixin(theme),
  '& .MuiDivider-root': {
    marginLeft: theme.spacing(1),
    marginRight: theme.spacing(1),
    borderColor: theme.palette.primary.contrastText,
  },
}))

const MainMenuTooltip = styled(({className, ...props}: TooltipProps) => (
  <Tooltip {...props} classes={{popper: className}} />
))(({theme}) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.primary.dark,
    fontSize: 13,
  },
}))

export type MainMenuItemProps = React.PropsWithChildren<{
  /**
   * Label shown in expanded menu
   */
  label: string
  /**
   * Icon to show in collapsed menu, only shown if there are no
   * children.
   */
  icon?: React.ReactNode
  /**
   * Url to navigate to on click, might only make sense with `Link` component.
   */
  to?: string
  /**
   * Whether the item is active and should be highlighted
   */
  active?: boolean
  /**
   * Props for a MUI badge to show on icon of the item
   */
  badge?: BadgeProps
}> &
  ListItemButtonProps &
  SxProps

function getNextColorMode(mode: 'system' | 'light' | 'dark') {
  if (mode === 'system') return 'light'
  if (mode === 'light') return 'dark'
  return 'system'
}

export const MainMenuItem = React.forwardRef<HTMLElement, MainMenuItemProps>(
  function MainMenuItem(
    {
      label,
      icon,
      active = false,
      children,
      badge,
      sx = {},
      ...listItemButtonProps
    },
    ref,
  ) {
    const iconElement = icon && (
      <Badge
        {...badge}
        sx={{
          '& .MuiBadge-badge': {left: 0, right: 'initial'},
        }}
      >
        <ListItemIcon
          sx={{
            minWidth: 0,
            mr: 'auto',
            justifyContent: 'center',
          }}
        >
          {icon}
        </ListItemIcon>
      </Badge>
    )
    return (
      <ListItem
        ref={ref as React.Ref<HTMLLIElement>}
        key={label}
        disablePadding
        sx={{
          display: 'block',
          '& .Mui-selected': {
            backgroundColor: 'rgba(255,255,255,0.2) !important',
          },
          '& .MuiListItemButton-root:hover': {
            backgroundColor: 'rgba(255,255,255,0.12) !important',
          },
        }}
      >
        <MainMenuTooltip
          title={label}
          placement='right'
          slotProps={{
            popper: {
              sx: {
                [`&.${tooltipClasses.popper}[data-popper-placement*="right"] .${tooltipClasses.tooltip}`]:
                  {
                    marginLeft: '0px',
                  },
              },
            },
          }}
        >
          <ListItemButton
            selected={active}
            sx={{
              minHeight: 48,
              justifyContent: 'center',
              px: 2.5,
              '& .MuiListItemIcon-root': {
                color: 'primary.contrastText',
              },
              '& .MuiListItemText-root': {
                color: 'primary.contrastText',
              },
              ...sx,
            }}
            {...listItemButtonProps}
          >
            {children && (
              <Box
                sx={{
                  minWidth: 0,
                  mr: 'auto',
                  justifyContent: 'center',
                }}
              >
                {children}
              </Box>
            )}
            {iconElement}
          </ListItemButton>
        </MainMenuTooltip>
      </ListItem>
    )
  },
)

export default function MainMenu() {
  const showDevToolsMenuItem = !import.meta.env.PROD
  const location = useLocation()
  const [storedMode, setStoredMode, resetStoredMode] =
    useLocalStorage<string>('appearance.theme')
  const modePreference =
    storedMode === 'light' || storedMode === 'dark' ? storedMode : 'system'
  const handleToggleColorMode = useCallback(() => {
    const nextMode = getNextColorMode(modePreference)
    if (nextMode === 'system') {
      resetStoredMode()
    } else {
      setStoredMode(nextMode)
    }
  }, [modePreference, setStoredMode, resetStoredMode])
  const {handleOpenClose: handleDevToolsOpenClose, open: devToolsOpen} =
    useDevTools()
  const currentPath = location.pathname
  const projectsPath = '/projects'
  const appsPath = '/apps'
  const apisPath = '/apis'
  const dashboardsPath = '/dashboards'
  const northPath = '/north'
  const actionsPath = '/actions'
  const groupsPath = '/groups'
  const isProjects = currentPath.startsWith(projectsPath)
  const isApps = currentPath.startsWith(appsPath)
  const isApis = currentPath.startsWith(apisPath)
  const isDashboards = currentPath.startsWith(dashboardsPath)
  const isNorth = currentPath.startsWith(northPath)
  const isActions = currentPath.startsWith(actionsPath)
  const isGroups = currentPath.startsWith(groupsPath)

  return (
    <MainMenuDrawer variant='permanent' open={false}>
      <List>
        <MainMenuItem label='Home' component={Link} to='/' sx={{px: 1.5}}>
          <Logo respectColorMode={false} />
        </MainMenuItem>
      </List>
      <Divider />
      <List sx={{flexGrow: 1}}>
        <ProjectsMainMenuItem
          label='Projects'
          icon={<ProjectIcon />}
          component={Link}
          to={projectsPath}
          active={isProjects}
          data-tour-id='menu-projects'
        />
        <MainMenuItem
          label='Apps'
          icon={<AppIcon />}
          component={Link}
          to={appsPath}
          active={isApps}
          data-tour-id='menu-apps'
        />
        {config?.north?.enabled && (
          <MainMenuItem
            label='NOMAD Remote Tools Hub (NORTH)'
            icon={<NORTHIcon />}
            component={Link}
            to={northPath}
            active={isNorth}
            data-tour-id='menu-north'
          />
        )}
        <MainMenuItem
          label='Actions'
          icon={<ActionsIcon />}
          component={Link}
          to={actionsPath}
          active={isActions}
          data-tour-id='menu-actions'
        />
        <MainMenuItem
          label='Dashboards'
          icon={<WebIcon />}
          component={Link}
          to={dashboardsPath}
          active={isDashboards}
          data-tour-id='menu-dashboards'
        />
        <MainMenuItem
          label='APIs'
          icon={<ApiIcon />}
          component={Link}
          to={apisPath}
          active={isApis}
          data-tour-id='menu-apis'
        />
      </List>
      <List>
        <MainMenuItem
          label='Groups'
          icon={<GroupIcon />}
          component={Link}
          to={groupsPath}
          active={isGroups}
          data-tour-id='menu-groups'
        />
        <Divider />
        {showDevToolsMenuItem && (
          <MainMenuItem
            label='Dev tools'
            icon={<DevIcon />}
            onClick={handleDevToolsOpenClose}
            active={devToolsOpen}
          />
        )}
        <MainMenuItem
          label='Switch color mode'
          icon={<ToggleColorModeIcon modePreference={modePreference} />}
          onClick={handleToggleColorMode}
          data-tour-id='menu-theme'
        />
        <LoginMainMenuItem data-tour-id='menu-profile' />
      </List>
    </MainMenuDrawer>
  )
}
