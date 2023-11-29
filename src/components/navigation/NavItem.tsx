import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import {
  ButtonBase,
  Collapse,
  IconButton,
  IconButtonTypeMap,
  Typography,
  generateUtilityClasses,
  styled,
} from '@mui/material'
import {OverridableComponent} from '@mui/material/OverridableComponent'
import React, {ReactNode, useCallback} from 'react'

import {SxProps} from '../../utils/types'

export interface NavItemProps {
  expanded?: boolean
  expandable?: boolean
  selected?: boolean
  onSelect?: () => void
  onToggle?: () => void
  component?: React.ElementType
  to?: string
  icon?: ReactNode
  label: string
  depth?: number
  alignWithExpandIcons?: boolean
  children?: ReactNode
  variant?: 'menuItem' | 'treeNode'
  disabled?: boolean
}

interface NavItemOwnerState extends NavItemProps {}

const classes = generateUtilityClasses('NavItem', [
  'root',
  'button',
  'icon',
  'label',
  'toggleButton',
  'content',
])

const NavItemToggleButton = styled(IconButton, {
  name: 'NavItem',
  slot: 'toggleButton',
})<{ownerState: NavItemOwnerState}>(({theme, ownerState}) => {
  const {expandable, expanded, variant = 'menuItem'} = ownerState
  return {
    marginY: -theme.spacing(1),
    marginLeft: theme.spacing(variant === 'menuItem' ? 2 : 1),
    marginRight: theme.spacing(variant === 'treeNode' ? 1 : 0),
    order: variant === 'menuItem' ? 1 : 0,
    padding: 0,
    color: theme.palette.action.active,
    '&.Mui-disabled': {
      color: expandable ? theme.palette.action.active : 'rgba(0, 0, 0, 0)',
    },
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

const NavItemButton = styled(ButtonBase, {
  name: 'NavItem',
  slot: 'button',
})<{ownerState: NavItemOwnerState}>(
  ({theme, ownerState: {depth = 0, selected = false, disabled = false}}) => ({
    borderRadius: theme.spacing(1),
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    margin: 4,
    marginBottom: 0,
    width: 'calc(100% - 8px)',
    height: 42,
    paddingRight: theme.spacing(2),
    paddingLeft: theme.spacing(depth * 2 + 2),
    justifyContent: 'start',
    ...(selected && {
      backgroundColor: theme.palette.action.selected,
    }),
    color: disabled ? theme.palette.action.disabled : undefined,
    '&:hover': {
      backgroundColor: theme.palette.action.selected,
    },
  }),
)

const NavItemIcon = styled('span', {name: 'NavItem', slot: 'icon'})(
  ({theme}) => ({
    marginRight: theme.spacing(1),
    paddingTop: 2,
    color: theme.palette.action.active,
  }),
)

const NavItemLabel = styled(Typography, {name: 'NavItem', slot: 'label'})<{
  ownerState: NavItemOwnerState
}>(({ownerState: {variant = 'menuItem'}}) => ({
  flexGrow: 1,
  textAlign: 'left',
  overflow: 'clip',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  ...(variant === 'menuItem' && {
    textTransform: 'uppercase',
    fontSize: 14,
    fontWeight: 700,
  }),
}))

const NavItemContent = styled(Collapse, {name: 'NavItem', slot: 'content'})(
  () => ({}),
)

const NavItemRoot = styled('div', {name: 'NavItem', slot: 'root'})(() => ({
  '&:last-child': {
    marginBottom: 4,
  },
}))

/**
 * Menu item component to populate the nav bar of a page. Its a controlled
 * component (`selected`, `onChange`). With children the menu item becomes an
 * accordion that expands when `selected`.
 */
export default function NavItem(props: NavItemProps & SxProps) {
  const {
    expanded = false,
    expandable = false,
    onSelect,
    onToggle,
    icon,
    label,
    alignWithExpandIcons = false,
    children,
    sx = [],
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
      <NavItemButton
        className={classes.button}
        ownerState={props}
        onClick={handleItemClick}
        {...buttonBaseProps}
      >
        {(expandable || alignWithExpandIcons) && (
          <NavItemToggleButton
            data-testid='toggle'
            className={classes.toggleButton}
            ownerState={props}
            size='small'
            component='span'
            disabled={!onToggle || !expandable}
            onClick={handleExpandClick}
          >
            <ExpandMoreIcon />
          </NavItemToggleButton>
        )}
        {icon && <NavItemIcon className={classes.icon}>{icon}</NavItemIcon>}
        <NavItemLabel className={classes.label} ownerState={props}>
          {label}
        </NavItemLabel>
      </NavItemButton>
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
