import {ListItemIcon, ListItemText, Typography} from '@mui/material'
import {capitalize} from 'lodash-es'
import React from 'react'

import ListItemContent from '../list/ListItemContent'
import {HistoryIcon} from '../misc/icons'
import ReorderableList, {
  ReorderableListContent,
  ReorderableListItem,
} from './ReorderableList'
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
  title?: string
  /**
   * The URL of the page. Will be used during page navigation.
   */
  path: string
  /**
   * The last time the page was visited.
   */
  lastVisited: Date
  onClick?: () => void
}

export function RecentItem({
  icon,
  title,
  lastVisited,
  path,
  onClick,
  placeholder = 'Unnamed Item',
}: RecentItemProps & {icon?: React.ReactNode; placeholder?: string}) {
  return (
    <ListItemContent path={path} onClick={onClick}>
      <ListItemIcon sx={{minWidth: 'auto'}}>{icon}</ListItemIcon>
      <ListItemText
        primary={
          <Typography
            variant='body2'
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontStyle: title ? undefined : 'italic',
            }}
          >
            {title || placeholder}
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
    </ListItemContent>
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
  onClear?: () => void
  /**
   * Optional icon to display for each item.
   */
  itemIcon?: React.ReactNode
  /**
   * Number of item slots to reserve space for in the layout.
   */
  reservedSlots?: number
  /**
   * Label for the type of items (e.g., "apps", "projects").
   * Used in the title and empty message.
   */
  itemLabel?: string
  /**
   * Maximum number of items to show when collapsed.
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
   * Custom render function for each item. When provided, replaces the
   * default NavListItem rendering. Receives the item data.
   */
  renderItem: (item: T) => React.ReactNode
}

/**
 * A container component for displaying recently visited pages. Shows recent items with
 * navigation and removal capabilities.  Supports collapsible list that shows a limited
 * number of items by default.
 */
export default function RecentItems({
  items,
  onRemove,
  onClear,
  reservedSlots = 1,
  itemLabel = 'items',
  maxVisibleItems = 3,
  expanded,
  onExpandToggle,
  renderItem,
}: RecentItemsProps) {
  return (
    <ReorderableList
      title={`Recent ${capitalize(itemLabel)}`}
      icon={<HistoryIcon fontSize='small' />}
      emptyMessage={`No recent ${itemLabel}`}
      reservedSlots={reservedSlots}
      isEmpty={items.length === 0}
      onClearAll={onClear}
      editing={true}
    >
      <ReorderableListContent
        maxVisibleItems={maxVisibleItems}
        expanded={expanded}
        onExpandToggle={onExpandToggle}
      >
        {items.map((item) => (
          <ReorderableListItem key={item.id} onRemove={() => onRemove(item.id)}>
            {renderItem ? renderItem(item) : <RecentItem {...item} />}
          </ReorderableListItem>
        ))}
      </ReorderableListContent>
    </ReorderableList>
  )
}
