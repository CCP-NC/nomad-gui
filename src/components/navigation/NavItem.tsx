import {
  Badge,
  BadgeProps,
  Box,
  ButtonBase,
  Collapse,
  IconButton,
  IconButtonTypeMap,
  Theme,
  Typography,
  generateUtilityClasses,
  styled,
} from '@mui/material'
import {OverridableComponent} from '@mui/material/OverridableComponent'
import React, {ReactNode, useCallback} from 'react'

import {SxProps} from '../../utils/types'
import {ExpandMoreIcon} from '../misc/icons'

type NavItemOwnerState = NavItemProps

const classes = generateUtilityClasses('NavItem', [
  'root',
  'button',
  'icon',
  'label',
  'badge',
  'toggleButton',
  'content',
  'actions',
])

const NavItemToggleButton = styled(IconButton, {
  name: 'NavItem',
  slot: 'toggleButton',
})<{ownerState: NavItemOwnerState}>(({theme, ownerState}) => {
  const {expanded} = ownerState
  return {
    transition: theme.transitions.create('transform', {
      duration: theme.transitions.duration.shortest,
    }),
    ...(expanded
      ? {
          transform: 'rotate(0deg)',
        }
      : {
          transform: 'rotate(-90deg)',
        }),
  }
}) as OverridableComponent<IconButtonTypeMap<{ownerState: NavItemOwnerState}>>

const NavItemRoot = styled('div', {name: 'NavItem', slot: 'root'})(() => ({}))

const NavItemButton = styled(ButtonBase, {
  name: 'NavItem',
  slot: 'button',
})<{ownerState: NavItemOwnerState}>(
  ({
    theme,
    ownerState: {selected = false, disabled = false, highlighted = false},
  }) => ({
    borderRadius: theme.spacing(1),
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    width: `100%`,
    boxSizing: 'border-box',
    height: 35,
    paddingRight: theme.spacing(1),
    paddingLeft: theme.spacing(2),
    justifyContent: 'start',
    ...(selected && {
      backgroundColor: theme.palette.action.selected,
    }),
    color: disabled ? theme.palette.action.disabled : undefined,
    '&:hover': {
      backgroundColor: theme.palette.action.selected,
    },
    '&.Mui-focusVisible, &:focus-visible': {
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: '-2px',
    },
    ...(highlighted && {
      '&::before': {
        display: 'block',
        content: '""',
        position: 'absolute',
        left: 4,
        top: 6,
        bottom: 6,
        borderRadius: 3,
        backgroundColor: theme.palette.primary.main,
        width: 6,
      },
    }),
  }),
)

const NavItemIcon = styled('span', {name: 'NavItem', slot: 'icon'})(
  ({theme}) => ({
    marginRight: theme.spacing(1),
    marginLeft: theme.spacing(2),
    paddingTop: 2,
    color: theme.palette.action.active,
  }),
)

const NavItemBadge = styled(Badge, {name: 'NavItem', slot: 'badge'})({
  maxWidth: '100%',
})

const NavItemLabel = styled(Typography, {name: 'NavItem', slot: 'label'})<{
  ownerState: NavItemOwnerState
}>(({ownerState: {variant = 'menuItem'}}) => ({
  textAlign: 'left',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  ...(variant === 'menuItem' && {
    textTransform: 'uppercase',
    fontSize: 14,
    fontWeight: 700,
  }),
}))

const NavItemActions = styled('div', {name: 'NavItem', slot: 'actions'})(
  () => ({
    whiteSpace: 'nowrap',
    pointerEvents: 'auto',
  }),
)

const NavItemContent = styled(Collapse, {name: 'NavItem', slot: 'content'})(
  ({theme}) => ({
    '& .MuiCollapse-wrapperInner': {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1),
      marginTop: theme.spacing(0),
    },
  }),
)

export type NavItemProps = {
  /**
   * Determines if the nav item is expandable and might have children.
   */
  expandable?: boolean
  /**
   * Determines if the nav item is expanded and shows its children.
   */
  expanded?: boolean
  /**
   * Called when the users clicks the collapse/expand button.
   */
  onToggle?: () => void
  /**
   * Determines if the nav item is selected.
   */
  selected?: boolean
  /**
   * When the user clicks on the nav item.
   */
  onSelect?: () => void
  /**
   * Determines if the nav item is highlighted with the primary color.
   */
  highlighted?: boolean
  /**
   * The component to render the nav item as. Default is button.
   */
  component?: React.ElementType
  /**
   * This prop is passed to the underlying component.
   */
  to?: string
  /**
   * An optional icon to display before the label.
   */
  icon?: ReactNode
  /**
   * A label for the nav item.
   */
  label?: string
  /**
   * Will layout the nav item to align with the expand icons of siblings, even
   * if the nav item is not expandable.
   */
  alignWithExpandIcons?: boolean
  /**
   * The children of the nav item. They are only shown if the nav item is
   * `expandable` and `expanded`.
   */
  children?: ReactNode
  /**
   * The variant of the nav item. Default is `menuItem` and is used to produce
   * a top-level nav item menu. The `treeNode` variant is used to create trees.
   * The `wide` variant is used to create a navigation items outside the
   * navigation panel.
   */
  variant?: 'menuItem' | 'treeNode' | 'wide'
  /**
   * The item is disabled. The appreance is different and all actions are
   * disabled.
   */
  disabled?: boolean
  /**
   * Optional props to create a MUI badge on the item label.
   */
  badge?: BadgeProps
  /**
   * Optional actions to display on the right side of the nav item.
   */
  actions?: ReactNode
  /**
   * Optional actions to display on the right side of the nav item.
   */
  container?: boolean
}

/** Returns true when an interaction originated in the item's action controls. */
export function isNavItemActionTarget(
  event: React.SyntheticEvent<HTMLElement>,
) {
  return (
    event.target instanceof HTMLElement &&
    Boolean(event.target.closest('[data-nav-item-actions]'))
  )
}

/**
 * Nav item component to populate the left-hand navigation of a page. It has two
 * controlled states `selected` and `expanded` (`onSelect`, `onToggle`).
 * Select determines if the nav item is highlighted. Expanded determines if the
 * children are shown or not. The `expandable` prop determines if the nav item
 * is expandable in principle; even nav items without children can be expandable.
 */
export default function NavItem(props: NavItemProps & SxProps) {
  const {
    expanded = false,
    expandable = false,
    highlighted,
    onSelect,
    onToggle,
    icon,
    label,
    alignWithExpandIcons = false,
    children,
    badge,
    container,
    sx = [],
    variant = 'menuItem',
    actions,
    ...buttonBaseProps
  } = props
  const handleItemClick = useCallback(() => onSelect?.(), [onSelect])
  const handleExpandClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      event.stopPropagation()
      event.nativeEvent.stopImmediatePropagation()
      onToggle?.()
    },
    [onToggle],
  )

  return (
    <NavItemRoot className={classes.root} sx={sx}>
      {!container && (
        <>
          <Box sx={{display: 'flex', alignItems: 'center'}}>
            <NavItemButton
              className={classes.button}
              ownerState={props}
              onClick={handleItemClick}
              disabled={!onSelect && !buttonBaseProps.to}
              {...buttonBaseProps}
            >
              {icon && (
                <NavItemIcon className={classes.icon}>{icon}</NavItemIcon>
              )}
              <Box
                sx={{
                  flexGrow: variant === 'wide' ? 0 : 1,
                  textAlign: 'left',
                }}
              >
                <NavItemBadge className={classes.badge} {...badge}>
                  <NavItemLabel className={classes.label} ownerState={props}>
                    {label}
                  </NavItemLabel>
                </NavItemBadge>
              </Box>
              {((expandable && onToggle) ||
                alignWithExpandIcons ||
                actions) && (
                <Box
                  data-nav-item-actions
                  sx={(theme: Theme) => ({
                    marginY: -theme.spacing(1),
                    marginRight: theme.spacing(1),
                    marginLeft: theme.spacing(0.5),
                    padding: 0,
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'row',
                    whiteSpace: 'nowrap',
                    pointerEvents: 'auto',
                  })}
                >
                  {((expandable && onToggle && variant !== 'wide') ||
                    alignWithExpandIcons) && (
                    <NavItemToggleButton
                      data-testid='toggle'
                      className={classes.toggleButton}
                      ownerState={props}
                      size='small'
                      component='span'
                      disabled={buttonBaseProps.disabled}
                      onClick={handleExpandClick}
                    >
                      <ExpandMoreIcon />
                    </NavItemToggleButton>
                  )}
                  <Box sx={{flexGrow: 1}} />
                </Box>
              )}
            </NavItemButton>
            <NavItemActions className={classes.actions} data-nav-item-actions>
              {expandable && onToggle && variant === 'wide' && (
                <NavItemToggleButton
                  data-testid='toggle'
                  className={classes.toggleButton}
                  ownerState={props}
                  size='small'
                  disabled={buttonBaseProps.disabled}
                  tabIndex={0}
                  aria-label={`${expanded ? 'Collapse' : 'Expand'} ${label}`}
                  aria-expanded={expanded}
                  onClick={handleExpandClick}
                >
                  <ExpandMoreIcon />
                </NavItemToggleButton>
              )}
              {actions}
            </NavItemActions>
          </Box>
        </>
      )}
      {expandable && children && (
        <NavItemContent
          className={classes.content}
          orientation='vertical'
          in={expanded}
          timeout={0}
        >
          {children}
        </NavItemContent>
      )}
    </NavItemRoot>
  )
}
