import {Alert, Box, CircularProgress, Divider, IconButton} from '@mui/material'
import {ReactNode} from 'react'

import useAuth from '../../hooks/useAuth'
import {CloseIcon} from '../misc/icons'
import {EmptyNotifications} from './EmptyNotifications'

export type UserNotification = {
  id: string
  message: ReactNode
}

export type UserNotifications = {
  items: UserNotification[]
  isLoading: boolean
  isError: boolean
}

type UserNotificationsProps = {
  notifications: UserNotifications
  onMarkAsSeen?: (id: string) => void
}

export function UserNotifications({
  notifications,
  onMarkAsSeen,
}: UserNotificationsProps) {
  const {isLoading, isError, items} = notifications
  const {user} = useAuth()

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

  return (
    <Box>
      {items.map((item, i) => (
        <Box key={item.id}>
          <Box sx={{display: 'flex', alignItems: 'flex-start'}}>
            <Box sx={{flexGrow: 1, minWidth: 0}}>{item.message}</Box>
            {onMarkAsSeen && (
              <IconButton
                size='small'
                aria-label='mark user notification as seen'
                onClick={() => onMarkAsSeen(item.id)}
                sx={{mr: 1, mt: 1}}
              >
                <CloseIcon fontSize='small' />
              </IconButton>
            )}
          </Box>
          {i < items.length - 1 && <Divider />}
        </Box>
      ))}
    </Box>
  )
}
