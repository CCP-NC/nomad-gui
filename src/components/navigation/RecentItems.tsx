import {
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material'
import {Link} from '@tanstack/react-router'
import {capitalize} from 'lodash-es'
import React from 'react'

import {HistoryIcon} from '../misc/icons'
import ReorderableList, {ReorderableListItem} from './ReorderableList'
import {formatLastVisited} from './common'

export type RecentItemProps = {
  /**
   * A unique identifier of the page.
   */
  id: string
  /**
   * The title of the page, will be shown to the user
   * to select a recent page.
   */
  title: string
  /**
   * The URL of the page. Will be used during page navigation.
   */
  path: string
  /**
   * The last time the page was visited.
   */
  lastVisited: Date
}

export function RecentItem({
  icon,
  title,
  lastVisited,
  path,
}: RecentItemProps & {icon?: React.ReactNode}) {
  return (
    <ListItemButton component={Link} to={path} sx={{height: '100%', gap: 1.5}}>
      <ListItemIcon sx={{minWidth: 'auto'}}>{icon}</ListItemIcon>
      <ListItemText
        primary={
          <Typography
            variant='body2'
            sx={{
              fontWeight: 700,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {title}
          </Typography>
        }
      />
      {lastVisited && (
        <Typography
          variant='caption'
          color='text.secondary'
          sx={{whiteSpace: 'nowrap', flexShrink: 0}}
        >
          {formatLastVisited(lastVisited)}
        </Typography>
      )}
    </ListItemButton>
  )
}

export type RecentItemsProps<T extends RecentItemProps = RecentItemProps> = {
  /**
   * Array of recent pages to display.
   */
  items: T[]
  /**
   * Callback when a single item is removed.
   */
  onRemove: (id: string) => void
  /**
   * Callback when all items are cleared.
   */
  onClear: () => void
  /**
   * Optional icon to display for each item.
   */
  itemIcon?: React.ReactNode
  /**
   * Number of item slots to reserve space for in the layout.
   * @default 3
   */
  reservedSlots?: number
  /**
   * Label for the type of items (e.g., "apps", "projects").
   * Used in the title and empty message.
   * @default "items"
   */
  itemLabel?: string
  /**
   * Maximum number of items to show when collapsed.
   * @default 3
   */
  maxVisibleItems?: number
  /**
   * Whether the list is expanded to show all items.
   * When undefined, the component manages expansion state internally.
   */
  expanded?: boolean
  /**
   * Callback when the expand/collapse state changes.
   */
  onExpandToggle?: (expanded: boolean) => void
  /**
   * Whether the list supports editing mode (remove items).
   * When true, shows an Edit button that toggles editing mode.
   * @default false
   */
  editable?: boolean
  /**
   * Custom render function for each item. When provided, replaces the
   * default NavListItem rendering. Receives the item data.
   */
  renderItem: (item: T) => React.ReactNode
}

/**
 * A container component for displaying recently visited pages.  Shows recent items with
 * navigation and removal capabilities.  Supports collapsible list that shows a limited
 * number of items by default.
 */
export default function RecentItems({
  items,
  onRemove,
  onClear,
  reservedSlots = 3,
  itemLabel = 'items',
  maxVisibleItems = 3,
  expanded,
  onExpandToggle,
  editable = true,
  renderItem,
}: RecentItemsProps) {
  return (
    <ReorderableList
      title={`Recent ${capitalize(itemLabel)}`}
      icon={<HistoryIcon color='primary' fontSize='small' />}
      emptyMessage={`No recent ${itemLabel}`}
      reservedSlots={reservedSlots}
      maxVisibleItems={maxVisibleItems}
      expanded={expanded}
      onExpandToggle={onExpandToggle}
      editable={editable}
      onClearAll={onClear}
    >
      {items.map((item) => (
        <ReorderableListItem key={item.id} onRemove={() => onRemove(item.id)}>
          {renderItem ? renderItem(item) : <RecentItem {...item} />}
        </ReorderableListItem>
      ))}
    </ReorderableList>
  )
}
