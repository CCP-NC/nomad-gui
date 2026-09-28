import {
  Alert,
  Box,
  CircularProgress,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material'
import {Fragment, ReactNode, RefObject, useRef, useState} from 'react'
import {Virtualizer, VirtualizerHandle} from 'virtua'

import useAuth from '../../hooks/useAuth'
import {CloseIcon} from '../misc/icons'
import {EmptyNotifications} from './EmptyNotifications'
import {
  NOTIFICATION_DATE_HEADER_HEIGHT,
  NotificationDateHeader,
  getNotificationDateGroup,
} from './NotificationDateHeader'
import type {NotificationListProps} from './NotificationsMenu'

export type UserNotification = {
  id: string
  message: ReactNode
  createdAt?: string
}

export type UserNotifications = {
  items: UserNotification[]
  isLoading: boolean
  isError: boolean
}

type UserNotificationsProps = NotificationListProps<UserNotifications> & {
  groupByDate?: boolean
}

export function UserNotifications({
  notifications,
  onMarkAsSeen,
  groupByDate = false,
  virtualized = false,
  viewportHeight = 400,
}: UserNotificationsProps) {
  const {isLoading, isError, items} = notifications
  const {user} = useAuth()
  const listRef = useRef<VirtualizerHandle>()
  const containerRef = useRef<HTMLDivElement>()
  const [activeGroupIndex, setActiveGroupIndex] = useState(0)

  if (!user) {
    return (
      <Box sx={{p: 2}}>
        <Alert severity='info'>Log in to see your notifications.</Alert>
      </Box>
    )
  }

  if (isLoading) {
    return (
      <Box display='flex' justifyContent='center' sx={{p: 2}}>
        <CircularProgress size={24} />
      </Box>
    )
  }

  if (isError) {
    return (
      <Box sx={{p: 2}}>
        <Alert severity='error'>Failed to load notifications.</Alert>
      </Box>
    )
  }

  if (items.length === 0) {
    return <EmptyNotifications label='No user notifications' />
  }

  const itemDateGroups = items.map((item) =>
    getNotificationDateGroup(item.createdAt),
  )
  const groupKeys = [...new Set(itemDateGroups.map((group) => group.key))]
  const groupStartIndexes = groupKeys.map((key) =>
    itemDateGroups.findIndex((group) => group.key === key),
  )
  const handleDateGroupSelect = (key: string) => {
    if (!virtualized) {
      const container = containerRef.current
      const groupHeader = Array.from(
        container?.querySelectorAll<HTMLElement>(
          '[data-notification-date-group]',
        ) ?? [],
      ).find((element) => element.dataset.notificationDateGroup === key)
      const firstGroupItem = groupHeader?.nextElementSibling
      if (!container || !(firstGroupItem instanceof HTMLElement)) return
      // Leave room for the sticky header, which covers the top of the list.
      container.scrollTo({
        top: firstGroupItem.offsetTop - NOTIFICATION_DATE_HEADER_HEIGHT,
        behavior: 'smooth',
      })
      return
    }

    const list = listRef.current
    const groupIndex = groupKeys.indexOf(key)
    if (!list || groupIndex < 0) return

    // The group's first row starts with its date header, so aligning the row
    // to the top places that header exactly under the sticky one.
    list.scrollToIndex(groupStartIndexes[groupIndex], {
      align: 'start',
      smooth: true,
    })
  }

  const renderedItems = items.map((item, i) => (
    <Fragment key={item.id}>
      {groupByDate &&
        (i === 0 || itemDateGroups[i].key !== itemDateGroups[i - 1].key) && (
          <NotificationDateHeader
            groupKey={itemDateGroups[i].key}
            label={itemDateGroups[i].label}
            onGroupSelect={handleDateGroupSelect}
          />
        )}
      <Box>
        <Box sx={{display: 'flex', alignItems: 'flex-start'}}>
          <Box sx={{flexGrow: 1, minWidth: 0}}>{item.message}</Box>
          {onMarkAsSeen && (
            <Tooltip title='Mark as read'>
              <IconButton
                size='small'
                aria-label='Mark as read'
                onClick={() => onMarkAsSeen(item.id)}
                sx={{mr: 1, mt: 1}}
              >
                <CloseIcon fontSize='small' />
              </IconButton>
            </Tooltip>
          )}
        </Box>
        {i < items.length - 1 && <Divider />}
      </Box>
    </Fragment>
  ))

  if (virtualized) {
    const handleScroll = (offset: number) => {
      const list = listRef.current
      if (!list) return

      let nextGroupIndex = 0
      groupStartIndexes.forEach((itemIndex, groupIndex) => {
        if (list.getItemOffset(itemIndex) <= offset) {
          nextGroupIndex = groupIndex
        }
      })
      setActiveGroupIndex(nextGroupIndex)
    }

    const activeGroup = itemDateGroups[groupStartIndexes[activeGroupIndex]]

    return (
      <Box
        ref={containerRef}
        role='region'
        aria-label='Scrollable user notifications'
        tabIndex={0}
        sx={{height: viewportHeight, width: '100%', overflowY: 'auto'}}
      >
        {groupByDate && activeGroup && (
          // Rows are absolutely positioned, so a header inside a row can only
          // stick within that row. This one lives in the scroll container
          // itself and the negative margin lets it overlay the first row.
          <Box
            sx={{
              position: 'sticky',
              top: 0,
              zIndex: 1,
              mb: `-${NOTIFICATION_DATE_HEADER_HEIGHT}px`,
            }}
          >
            <NotificationDateHeader
              groupKey={activeGroup.key}
              label={activeGroup.label}
              onGroupSelect={handleDateGroupSelect}
            />
          </Box>
        )}
        <Virtualizer
          ref={listRef as RefObject<VirtualizerHandle>}
          scrollRef={containerRef as RefObject<HTMLElement>}
          onScroll={handleScroll}
        >
          {renderedItems}
        </Virtualizer>
      </Box>
    )
  }

  return (
    <Box
      ref={containerRef}
      role='region'
      aria-label='Scrollable user notifications'
      sx={{
        position: 'relative',
        height: viewportHeight,
        width: '100%',
        overflowY: 'auto',
      }}
    >
      {renderedItems}
    </Box>
  )
}
