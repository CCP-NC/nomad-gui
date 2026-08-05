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
  // Only an item that has somewhere to go becomes a link: a `Link` without a
  // target resolves to the current location and would then present itself as
  // the current page. Anything else is a plain `div` rather than the default
  // `li`, because the surrounding `ListItemBase` already is the list item.
  const isLink = !onClick && Boolean(path)

  return (
    <ListItem
      disablePadding
      onClick={onClick}
      component={isLink ? Link : 'div'}
      to={isLink ? path : undefined}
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
