import {
  Badge,
  BadgeProps,
  Collapse,
  IconButton,
  IconButtonTypeMap,
  List,
  ListItemText,
  generateUtilityClasses,
} from '@mui/material'
import Divider from '@mui/material/Divider'
import ListItem from '@mui/material/ListItem'
import ListItemButton, {ListItemButtonProps} from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import {OverridableComponent} from '@mui/material/OverridableComponent'
import Tooltip, {TooltipProps, tooltipClasses} from '@mui/material/Tooltip'
import {styled} from '@mui/material/styles'
import {Link, useLocation} from '@tanstack/react-router'
import * as React from 'react'
import {useCallback, useMemo, useState} from 'react'

import config from '../../config'
import {mainMenuCollapsedWidth, mainMenuExpandedWidth} from '../../constants'
import {SxProps} from '../../utils/types'
import {PinnedActionProps} from '../actions/PinnedAction'
import PinnedActions from '../actions/PinnedActions'
import {useRunActionDialog} from '../actions/useRunActionDialog'
import {PinnedApiProps} from '../apis/PinnedApi'
import PinnedApis from '../apis/PinnedApis'
import {PinnedAppProps} from '../apps/PinnedApp'
import PinnedApps from '../apps/PinnedApps'
import {PinnedDashboardProps} from '../dashboards/PinnedDashboard'
import PinnedDashboards from '../dashboards/PinnedDashboards'
import useDevTools from '../devTools/useDevTools'
import {
  ActionsIcon,
  ApiIcon,
  AppIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DevIcon,
  ExpandMoreIcon,
  GroupIcon,
  NORTHIcon,
  ProjectIcon,
  WebIcon,
} from '../misc/icons'
import {PinnedNorthToolProps} from '../north/NorthToolListItem'
import PinnedNORTHTools from '../north/PinnedNORTHTools'
import {PinnedProjectProps} from '../projects/PinnedProject'
import PinnedProjects from '../projects/PinnedProjects'
import {Logo} from '../theme/Theme'
import {useUserStorage} from '../userStorage/useUserStorage'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import {isAppSearchPath, useAutoCollapse} from './useAutoCollapse'
import useMainMenu, {mainMenuContext} from './useMainMenu'

const classes = generateUtilityClasses('MainMenu', ['root'])

type MainMenuOwnerState = {collapsed: boolean}

/**
 * Toggles the sub items of an item. Rendered as a `span`, because the item
 * itself may be a link and a button is not valid inside an anchor.
 */
const MainMenuToggleButton = styled(IconButton, {
  name: 'MainMenu',
  slot: 'toggleButton',
})<{ownerState: {expanded: boolean}}>(({theme, ownerState: {expanded}}) => ({
  transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
  transition: theme.transitions.create('transform', {
    duration: theme.transitions.duration.shortest,
  }),
})) as OverridableComponent<
  IconButtonTypeMap<{ownerState: {expanded: boolean}}>
>

/**
 * The menu is a plain flex column instead of a `Drawer`, so that its width
 * participates in the layout of its siblings and so that it can itself be
 * placed inside a `Drawer`.
 */
const MainMenuRoot = styled('nav', {
  name: 'MainMenu',
  slot: 'root',
})<{ownerState: MainMenuOwnerState}>(({theme, ownerState: {collapsed}}) => ({
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  flexShrink: 0,
  boxSizing: 'border-box',
  // A long label is clipped rather than widening the menu
  overflowX: 'hidden',
  overflowY: 'auto',
  whiteSpace: 'nowrap',
  backgroundColor: theme.palette.background.paper,
  width: collapsed ? mainMenuCollapsedWidth : mainMenuExpandedWidth,
  '& .MuiDivider-root': {
    marginLeft: theme.spacing(1),
    marginRight: theme.spacing(1),
  },
  // Every row of the menu shares one highlight: a rounded rectangle inset from
  // the edges of the menu. Sub items such as the pinned ones bring list items
  // of their own, so they are reached with a selector from here rather than
  // through props, which also leaves them looking the way they do elsewhere.
  '& .MuiListItemButton-root': {
    borderRadius: 8,
    marginLeft: theme.spacing(1),
    marginRight: theme.spacing(1),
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
  /**
   * Hides the visible label and lets the icon span the whole width. The label
   * is still used as the accessible name and in the tooltip. Useful for items
   * whose icon already contains the label.
   */
  hideLabel?: boolean
  /**
   * Identifies the item when remembering whether its sub items are shown.
   * Defaults to the label.
   */
  itemId?: string
  /**
   * Whether the sub items are shown initially. Only relevant for items with
   * children, and only used until the user expands/collapses the item.
   */
  defaultExpanded?: boolean
  /**
   * Whether the sub items are shown. Makes the expanded state controlled.
   */
  expanded?: boolean
  /**
   * Called whenever the expanded state should change.
   */
  onExpandedChange?: (expanded: boolean) => void
}> &
  ListItemButtonProps &
  SxProps

function getNextColorMode(mode: 'system' | 'light' | 'dark') {
  if (mode === 'system') return 'light'
  if (mode === 'light') return 'dark'
  return 'system'
}

/**
 * A single item of the `MainMenu`. Items can be nested by passing other
 * `MainMenuItem`s as children: the children are then rendered as indented sub
 * items that can be expanded/collapsed. Sub items are never shown while the
 * menu itself is collapsed; clicking a parent item uncollapses the menu and
 * expands the item instead.
 */
export const MainMenuItem = React.forwardRef<HTMLElement, MainMenuItemProps>(
  function MainMenuItem(
    {
      label,
      icon,
      active = false,
      children,
      badge,
      hideLabel = false,
      itemId,
      defaultExpanded = false,
      expanded: expandedProp,
      onExpandedChange,
      onClick,
      sx = {},
      ...listItemButtonProps
    },
    ref,
  ) {
    const {collapsed, setCollapsed, depth, expandedItems, setItemExpanded} =
      useMainMenu()
    const [internalExpanded, setInternalExpanded] = useState(defaultExpanded)
    // `toArray` rather than `count`, because the latter also counts the
    // `null`/`false` that a conditionally rendered sub item leaves behind.
    const hasChildren = React.Children.toArray(children).length > 0
    // The remembered state wins over `defaultExpanded`, but only once the user
    // has actually expanded/collapsed this item.
    const key = itemId ?? label
    const expanded = expandedProp ?? expandedItems?.[key] ?? internalExpanded

    const setExpanded = useCallback(
      (value: boolean) => {
        if (expandedProp === undefined) {
          setInternalExpanded(value)
          setItemExpanded?.(key, value)
        }
        onExpandedChange?.(value)
      },
      [expandedProp, onExpandedChange, setItemExpanded, key],
    )

    const handleClick = useCallback(
      (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
        // The toggle button is hidden while collapsed, so clicking the item
        // itself makes room for the sub items. Otherwise the item only acts as
        // a link/button and expanding is left to the toggle.
        if (hasChildren && collapsed) {
          setCollapsed(false)
          setExpanded(true)
        }
        onClick?.(event)
      },
      [hasChildren, collapsed, setCollapsed, setExpanded, onClick],
    )

    const handleToggle = useCallback(
      (event: React.MouseEvent<HTMLElement>) => {
        // The item may be a link, so the toggle must neither navigate nor
        // trigger the item's own click handler.
        event.preventDefault()
        event.stopPropagation()
        event.nativeEvent.stopImmediatePropagation()
        setExpanded(!expanded)
      },
      [expanded, setExpanded],
    )

    const childContext = useMemo(
      () => ({
        collapsed,
        setCollapsed,
        depth: depth + 1,
        expandedItems,
        setItemExpanded,
      }),
      [collapsed, setCollapsed, depth, expandedItems, setItemExpanded],
    )

    // A hidden label leaves the whole row to the icon
    const growIcon = hideLabel && !collapsed
    const iconElement = icon && (
      <Badge
        {...badge}
        sx={{
          '& .MuiBadge-badge': {left: 0, right: 'initial'},
          ...(growIcon && {flexGrow: 1, minWidth: 0}),
        }}
      >
        <ListItemIcon
          sx={{
            minWidth: 0,
            mr: collapsed || hideLabel ? 'auto' : 1,
            justifyContent: growIcon ? 'flex-start' : 'center',
            ...(growIcon && {width: '100%'}),
            // The icon keeps identifying the section while the menu is
            // collapsed and the label is not there to do it
            ...(active && {color: 'primary.main'}),
          }}
        >
          {icon}
        </ListItemIcon>
      </Badge>
    )
    const button = (
      <ListItemButton
        selected={active}
        onClick={handleClick}
        // The label is not rendered while collapsed and a badge may contribute
        // its count to the content, so the accessible name is set explicitly.
        aria-label={label}
        sx={{
          height: 46,
          justifyContent: collapsed ? 'center' : 'initial',
          alignItems: 'center',
          // The highlight is inset from the menu, which leaves a collapsed item
          // barely wider than its icon: the gutters have to give way for the
          // icon to keep its distance from the rounded corners.
          pr: 1.5,
          pl: 1.5 + (collapsed ? 0 : depth * 1.5),
          ...sx,
        }}
        {...listItemButtonProps}
      >
        {iconElement}
        {!hideLabel && !collapsed && (
          <ListItemText
            primary={label}
            slotProps={{
              primary: active
                ? {sx: {color: 'primary.main', fontWeight: 'fontWeightBold'}}
                : undefined,
            }}
          />
        )}
        {hasChildren && !collapsed && (
          <MainMenuToggleButton
            data-testid='toggle'
            ownerState={{expanded}}
            component='span'
            size='small'
            onClick={handleToggle}
            aria-label={`${expanded ? 'Hide' : 'Show'} ${label} sub items`}
          >
            <ExpandMoreIcon />
          </MainMenuToggleButton>
        )}
      </ListItemButton>
    )

    return (
      <ListItem
        ref={ref as React.Ref<HTMLLIElement>}
        disablePadding
        sx={{display: 'block'}}
      >
        {/* The label is only rendered while expanded, so only while collapsed
        is a tooltip needed. */}
        {collapsed ? (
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
            {button}
          </MainMenuTooltip>
        ) : (
          button
        )}
        {hasChildren && (
          <Collapse in={!collapsed && expanded} timeout='auto' unmountOnExit>
            {/* A div rather than a list, because the sub items are not
            necessarily list items themselves. No padding: sub items that are
            `MainMenuItem`s indent themselves by their depth, and anything else
            is free to span the full width. */}
            <List
              component='div'
              disablePadding
              sx={{
                // Sub items are links of their own and the router marks the one
                // matching the current page, or a subpath of it. Highlighting
                // them from here keeps them from having to know where they sit.
                '& [data-status="active"] .MuiListItemText-root .MuiTypography-root':
                  {
                    color: 'primary.main',
                    fontWeight: 'fontWeightBold',
                  },
              }}
            >
              <mainMenuContext.Provider value={childContext}>
                {children}
              </mainMenuContext.Provider>
            </List>
          </Collapse>
        )}
      </ListItem>
    )
  },
)

export type MainMenuProps = {
  /**
   * Whether the menu is collapsed and only shows icons. Makes the collapsed
   * state controlled.
   */
  collapsed?: boolean
  /**
   * Whether the menu is collapsed initially.
   */
  defaultCollapsed?: boolean
  /**
   * Called whenever the collapsed state should change.
   */
  onCollapsedChange?: (collapsed: boolean) => void
  /**
   * Disables collapsing altogether. The menu is always expanded and the
   * collapse button is not shown. Useful when the menu is placed inside a
   * temporary `Drawer`.
   */
  disableCollapse?: boolean
} & SxProps

export default function MainMenu({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  disableCollapse = false,
  sx = {},
}: MainMenuProps) {
  const showDevToolsMenuItem = !import.meta.env.PROD
  const location = useLocation()
  const {handleOpenClose: handleDevToolsOpenClose, open: devToolsOpen} =
    useDevTools()

  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed)
  const collapsed = disableCollapse
    ? false
    : (collapsedProp ?? internalCollapsed)
  const setCollapsed = useCallback(
    (value: boolean) => {
      if (disableCollapse) return
      if (collapsedProp === undefined) {
        setInternalCollapsed(value)
      }
      onCollapsedChange?.(value)
    },
    [disableCollapse, collapsedProp, onCollapsedChange],
  )
  const handleToggleCollapsed = useCallback(
    () => setCollapsed(!collapsed),
    [collapsed, setCollapsed],
  )
  // An app shows a menu of its own right next to this one, which leaves the
  // user with two competing left rails. Make room for it and give the menu back
  // the way it was on the way out.
  useAutoCollapse({
    active: !disableCollapse && isAppSearchPath(location.pathname),
    collapsed,
    setCollapsed,
  })
  // Which items show their sub items is remembered per user. Signed out the
  // storage is a no-op and items simply keep their state for the session.
  const [expandedItems, setExpandedItems] =
    useUserStorage<Record<string, boolean>>('mainMenu.expanded')
  const setItemExpanded = useCallback(
    (id: string, value: boolean) => {
      setExpandedItems((previous) => ({...previous, [id]: value}))
    },
    [setExpandedItems],
  )

  const contextValue = useMemo(
    () => ({
      collapsed,
      setCollapsed,
      depth: 0,
      expandedItems,
      setItemExpanded,
    }),
    [collapsed, setCollapsed, expandedItems, setItemExpanded],
  )

  const currentPath = location.pathname
  const projectsPath = '/projects'
  const appsPath = '/apps'
  const apisPath = '/apis'
  const dashboardsPath = '/dashboard-tools'
  const northPath = '/north-tools'
  const actionsPath = '/actions'
  const groupsPath = '/groups'
  const isProjects = currentPath.startsWith(projectsPath)
  const isApps = currentPath.startsWith(appsPath)
  const isApis = currentPath.startsWith(apisPath)
  const isDashboards = currentPath.startsWith(dashboardsPath)
  const isNorth = currentPath.startsWith(northPath)
  const isActions = currentPath.startsWith(actionsPath)
  const isGroups = currentPath.startsWith(groupsPath)

  // Pinned items are shown as sub items of the matching menu item. They are
  // empty when the user is not signed in, in which case the item has no sub
  // items at all.
  const [pinnedProjects] =
    useUserStoragePinned<PinnedProjectProps>('projects.pinned')
  const [pinnedApps] = useUserStoragePinned<PinnedAppProps>('apps.pinned')
  const [pinnedNorthTools] =
    useUserStoragePinned<PinnedNorthToolProps>('north.pinned')
  const [pinnedActions] =
    useUserStoragePinned<PinnedActionProps>('actions.pinned')
  const [pinnedDashboards] =
    useUserStoragePinned<PinnedDashboardProps>('dashboards.pinned')
  const [pinnedApis] = useUserStoragePinned<PinnedApiProps>('apis.pinned')

  // A pinned action is not a page: it is run through the run dialog instead.
  const [actionToRun, setActionToRun] = useState<PinnedActionProps>()
  const {open: openRunAction, dialog: runActionDialog} = useRunActionDialog({
    initialActionId: actionToRun?.id,
  })
  const handleRunAction = useCallback(
    (action: PinnedActionProps) => {
      setActionToRun(action)
      openRunAction()
    },
    [openRunAction],
  )

  return (
    <mainMenuContext.Provider value={contextValue}>
      <MainMenuRoot
        className={classes.root}
        ownerState={{collapsed}}
        sx={sx}
        aria-label='main menu'
      >
        <List sx={{flexGrow: 1}}>
          <MainMenuItem
            label='Home'
            hideLabel
            icon={<Logo size={24} variant={collapsed ? 'square' : 'full'} />}
            component={Link}
            to='/'
            sx={{mt: '-2px', mb: 1}}
          />
          <MainMenuItem
            label='Projects'
            icon={<ProjectIcon />}
            component={Link}
            to={projectsPath}
            active={isProjects}
            defaultExpanded={isProjects}
            data-tour-id='menu-projects'
          >
            {pinnedProjects.length > 0 && <PinnedProjects variant='menu' />}
          </MainMenuItem>
          <MainMenuItem
            label='Apps'
            icon={<AppIcon />}
            component={Link}
            to={appsPath}
            active={isApps}
            defaultExpanded={isApps}
            data-tour-id='menu-apps'
          >
            {pinnedApps.length > 0 && <PinnedApps variant='menu' />}
          </MainMenuItem>
          {config?.north?.enabled && (
            <MainMenuItem
              label='NORTH'
              icon={<NORTHIcon />}
              component={Link}
              to={northPath}
              active={isNorth}
              defaultExpanded={isNorth}
              data-tour-id='menu-north'
            >
              {pinnedNorthTools.length > 0 && (
                <PinnedNORTHTools variant='menu' />
              )}
            </MainMenuItem>
          )}
          <MainMenuItem
            label='Actions'
            icon={<ActionsIcon />}
            component={Link}
            to={actionsPath}
            active={isActions}
            defaultExpanded={isActions}
            data-tour-id='menu-actions'
          >
            {pinnedActions.length > 0 && (
              <PinnedActions variant='menu' onSelect={handleRunAction} />
            )}
          </MainMenuItem>
          <MainMenuItem
            label='Dashboards'
            icon={<WebIcon />}
            component={Link}
            to={dashboardsPath}
            active={isDashboards}
            defaultExpanded={isDashboards}
            data-tour-id='menu-dashboards'
          >
            {pinnedDashboards.length > 0 && <PinnedDashboards variant='menu' />}
          </MainMenuItem>
          <MainMenuItem
            label='APIs'
            icon={<ApiIcon />}
            component={Link}
            to={apisPath}
            active={isApis}
            defaultExpanded={isApis}
            data-tour-id='menu-apis'
          >
            {pinnedApis.length > 0 && <PinnedApis variant='menu' />}
          </MainMenuItem>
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
          {showDevToolsMenuItem && (
            <MainMenuItem
              label='Dev tools'
              icon={<DevIcon />}
              onClick={handleDevToolsOpenClose}
              active={devToolsOpen}
            />
          )}
          {!disableCollapse && (
            <>
              <Divider />
              <MainMenuItem
                label={collapsed ? 'Expand menu' : 'Collapse menu'}
                icon={collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
                onClick={handleToggleCollapsed}
                data-testid='main-menu-collapse-toggle'
              />
            </>
          )}
        </List>
      </MainMenuRoot>
      {/* Only mounted once an action has been picked. The dialog fetches the
      action schemas as soon as it mounts, which should not happen on every
      page just because the menu is there. */}
      {actionToRun && runActionDialog}
    </mainMenuContext.Provider>
  )
}
