import {ListItem} from '@mui/material'
import {Link} from '@tanstack/react-router'
import {type ReactNode} from 'react'

export type ListItemContentProps = {
  path?: string
  onClick?: () => void
  children: ReactNode
}

/**
 * Component that represents a clickable area and can be used within a regular MUI
 * ListItem or ListItemButton.
 */
export default function ListItemContent({
  path,
  onClick,
  children,
}: ListItemContentProps) {
  return (
    <ListItem
      disablePadding
      onClick={onClick}
      component={onClick ? undefined : Link}
      to={onClick ? undefined : path}
      sx={{
        height: '100%',
        // Allow the content to grow into available space and shrink below its
        // intrinsic width so trailing actions stay visible and text ellipsizes.
        flex: 1,
        minWidth: 0,
        gap: 1.5,
        py: 0.5,
        color: 'text.primary',
        cursor: path || onClick ? 'pointer' : 'default',
      }}
    >
      {children}
    </ListItem>
  )
}
