import {Badge, BadgeProps, List} from '@mui/material'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import ListItem from '@mui/material/ListItem'
import ListItemButton, {ListItemButtonProps} from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import Tooltip, {TooltipProps, tooltipClasses} from '@mui/material/Tooltip'
import {CSSObject, Theme, styled} from '@mui/material/styles'
import * as React from 'react'

import config from '../../config'
import {mainMenuWidth} from '../../constants'
import {ProjectsMainMenuItem} from '../../pages/projects/ProjectsPage'
import {SxProps} from '../../utils/types'
import useDevTools from '../devTools/useDevTools'
import {
  ActionsIcon,
  AppIcon,
  DevIcon,
  GroupIcon,
  NORTHIcon,
  ToggleColorModeIcon,
} from '../misc/icons'
import Link from '../routing/Link'
import useRoute from '../routing/useRoute'
import {Logo} from '../theme/Theme'
import useThemeSettings from '../theme/useThemeSettings'
import {LoginMainMenuItem} from './LoginMainMenuItem'

const mixin = (theme: Theme): CSSObject => ({
  background: theme.palette.primary.dark,
  border: 'none',
  overflowX: 'hidden',
  width: mainMenuWidth,
})

const MainMenuDrawer = styled(Drawer)(({theme}) => ({
  zIndex: 0,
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
  const {matches} = useRoute()
  const {handleToggleColorMode} = useThemeSettings()
  const {handleOpenClose: handleDevToolsOpenClose, open: devToolsOpen} =
    useDevTools()
  const open = false

  return (
    <MainMenuDrawer variant='permanent' open={open}>
      <List>
        <MainMenuItem label='Home' component={Link} to='/' sx={{px: 1.5}}>
          <Logo />
        </MainMenuItem>
      </List>
      <Divider />
      <List sx={{flexGrow: 1}}>
        <ProjectsMainMenuItem component={Link} />
        <MainMenuItem
          label='Apps'
          icon={<AppIcon />}
          component={Link}
          to='/apps'
          active={matches('/apps')}
        />
        {config?.north?.enabled && (
          <MainMenuItem
            label='NOMAD Remote Tools Hub (NORTH)'
            icon={<NORTHIcon />}
            component={Link}
            to='/north'
            active={matches('/north')}
          />
        )}
        {config?.temporal?.enabled && (
          <MainMenuItem
            label='Actions'
            icon={<ActionsIcon />}
            component={Link}
            to='/actions'
            active={matches('/actions')}
          />
        )}
      </List>
      <List>
        <MainMenuItem
          label='Groups'
          icon={<GroupIcon />}
          component={Link}
          to='/groups'
          active={matches('/groups')}
        />
        <Divider />
        <MainMenuItem
          label='Dev tools'
          icon={<DevIcon />}
          onClick={handleDevToolsOpenClose}
          active={devToolsOpen}
        />
        <MainMenuItem
          label={'Switch color mode'}
          icon={<ToggleColorModeIcon />}
          onClick={handleToggleColorMode}
        />
        <LoginMainMenuItem />
      </List>
    </MainMenuDrawer>
  )
}
