import {Box, ButtonBase, Typography} from '@mui/material'
import {Theme} from '@mui/material/styles'

export type NotificationDateGroup = {
  key: string
  label: string
}

export const NOTIFICATION_DATE_HEADER_HEIGHT = 28

export function sortNotificationsByDate<T extends {createdAt?: string}>(
  notifications: T[],
) {
  return [...notifications].sort((left, right) => {
    const leftTime = left.createdAt ? new Date(left.createdAt).getTime() : 0
    const rightTime = right.createdAt ? new Date(right.createdAt).getTime() : 0
    return (
      (Number.isNaN(rightTime) ? 0 : rightTime) -
      (Number.isNaN(leftTime) ? 0 : leftTime)
    )
  })
}

export function getNotificationDateGroup(
  createdAt?: string,
  now = new Date(),
): NotificationDateGroup {
  const date = createdAt ? new Date(createdAt) : undefined
  if (!date || Number.isNaN(date.getTime())) {
    return {key: 'older', label: 'Older'}
  }

  const dateStart = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  )
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const dayDifference = Math.round(
    (todayStart.getTime() - dateStart.getTime()) / 86_400_000,
  )
  if (dayDifference <= 0) return {key: 'today', label: 'Today'}
  if (dayDifference === 1) return {key: 'yesterday', label: 'Yesterday'}
  if (dayDifference <= 7) return {key: 'last-week', label: 'Last week'}
  if (dayDifference <= 30) return {key: 'last-month', label: 'Last month'}
  return {key: 'older', label: 'Older'}
}

type NotificationDateHeaderProps = {
  groupKey: string
  label: string
  onGroupSelect?: (key: string) => void
}

export function NotificationDateHeader({
  groupKey,
  label,
  onGroupSelect,
}: NotificationDateHeaderProps) {
  return (
    <Box
      data-notification-date-group={groupKey}
      sx={(theme: Theme) => ({
        position: 'sticky',
        top: 0,
        zIndex: theme.zIndex.appBar,
        alignSelf: 'stretch',
        flexShrink: 0,
        width: '100%',
        height: NOTIFICATION_DATE_HEADER_HEIGHT,
        bgcolor: 'background.paper',
      })}
    >
      {onGroupSelect ? (
        <ButtonBase
          aria-label={`Jump to ${label} notifications`}
          onClick={() => onGroupSelect(groupKey)}
          sx={{
            justifyContent: 'flex-start',
            width: '100%',
            height: '100%',
            px: 2,
          }}
        >
          <Typography variant='caption' fontWeight={600}>
            {label}
          </Typography>
        </ButtonBase>
      ) : (
        <Typography
          component='div'
          variant='caption'
          fontWeight={600}
          sx={{display: 'flex', alignItems: 'center', height: '100%', px: 2}}
        >
          {label}
        </Typography>
      )}
    </Box>
  )
}
