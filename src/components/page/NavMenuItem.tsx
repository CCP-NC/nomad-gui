import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import {Box, ButtonBase, Collapse, IconButton, Typography} from '@mui/material'
import React, {ReactNode, useCallback} from 'react'

export type NavMenuItemProps = {
  expanded?: boolean
  expandable?: boolean
  selected?: boolean
  onSelect?: () => void
  onToggle?: () => void
  component?: React.ElementType
  to?: string
  icon?: ReactNode
  label: string
  expandIconPosition?: 'start' | 'end'
  depth?: number
  alignWithExpandIcons?: boolean
  children?: ReactNode
}

/**
 * Menu item component to populate the nav bar of a page. Its a controlled
 * component (`selected`, `onChange`). With children the menu item becomes an
 * accordion that expands when `selected`.
 */
export default function NavMenuItem({
  selected = false,
  expanded = false,
  expandable = false,
  onSelect,
  onToggle,
  icon,
  label,
  depth = 0,
  expandIconPosition = 'start',
  alignWithExpandIcons = false,
  children,
  ...buttonBaseProps
}: NavMenuItemProps) {
  const hasToggle = !!onToggle
  const handleItemClick = useCallback(() => onSelect?.(), [])
  const handleExpandClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      event.stopPropagation()
      event.nativeEvent.stopImmediatePropagation()
      onToggle?.()
    },
    [onToggle],
  )

  const collapseButton = (expandable || alignWithExpandIcons) && (
    <IconButton
      data-testid='toggle'
      component='span'
      size='small'
      disabled={!hasToggle || !expandable}
      onClick={handleExpandClick}
      sx={(theme) => ({
        marginY: -1,
        marginLeft: expandIconPosition === 'end' ? 1 : 0,
        marginRight: expandIconPosition === 'start' ? 1 : 0,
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
      })}
    >
      <ExpandMoreIcon />
    </IconButton>
  )

  return (
    <Box sx={{marginY: 0}}>
      <ButtonBase
        sx={{
          display: 'flex',
          flexDirection: 'row',
          paddingX: 1,
          paddingY: 1,
          paddingLeft: (theme) => theme.spacing(depth * 2 + 1),
          width: '100%',
          justifyContent: 'start',
          ...(selected && {
            backgroundColor: (theme) => theme.palette.action.selected,
          }),
          '&:hover': {
            backgroundColor: (theme) => theme.palette.action.hover,
          },
        }}
        onClick={handleItemClick}
        {...buttonBaseProps}
      >
        {expandIconPosition === 'start' && collapseButton}
        {icon && (
          <Box
            sx={{
              marginRight: 1,
              color: (theme) => theme.palette.action.active,
            }}
          >
            {icon}
          </Box>
        )}
        <Box sx={{flexGrow: 1, overflow: 'hidden'}}>
          {typeof label === 'string' ? (
            <Typography
              sx={{
                textAlign: 'left',
                overflow: 'clip',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {label}
            </Typography>
          ) : (
            label
          )}
        </Box>
        {expandIconPosition === 'end' && collapseButton}
      </ButtonBase>
      {expandable && children && (
        <Collapse orientation='vertical' in={expanded}>
          {children}
        </Collapse>
      )}
    </Box>
  )
}
