import {Box, Typography} from '@mui/material'
import {Link} from '@tanstack/react-router'

import DisplayString from '../values/utils/DisplayString'
import {UserNotification} from './UserNotifications'
import {ServerNotification} from './useNotificationStream'

type OwnershipNotificationProps = {
  resourceType: 'upload' | 'group'
  resourceId: string
  resourceName?: string
  event: 'request' | 'refused'
}

type OwnershipServerNotification = ServerNotification & {
  data: {
    event: 'request' | 'refused'
    resource_type: 'upload' | 'group'
    resource_id: string
    resource_name: string
  }
}

/**
 * Converts a server-side ownership transfer notification to its UI model.
 * Returns undefined for notifications this renderer does not support.
 */
export function toOwnershipUserNotification(
  notification: ServerNotification,
): UserNotification | undefined {
  const {event, resource_type, resource_id} = notification.data
  if (
    (resource_type !== 'upload' && resource_type !== 'group') ||
    (event !== 'request' && event !== 'refused') ||
    typeof resource_id !== 'string'
  ) {
    return undefined
  }

  const ownership = notification as OwnershipServerNotification

  return {
    id: ownership.id,
    createdAt: ownership.created_at,
    message: (
      <OwnershipNotification
        resourceType={ownership.data.resource_type}
        resourceId={ownership.data.resource_id}
        resourceName={
          typeof ownership.data.resource_name === 'string'
            ? ownership.data.resource_name
            : undefined
        }
        event={ownership.data.event}
      />
    ),
  }
}

export function OwnershipNotification({
  resourceType,
  resourceId,
  resourceName,
  event,
}: OwnershipNotificationProps) {
  const label = resourceName || resourceId
  const resourceLabel = resourceType === 'group' ? 'group' : 'project'

  const truncatedLabel = (
    <Box component='span' sx={{whiteSpace: 'nowrap'}}>
      <DisplayString
        component='span'
        variant='inherit'
        sx={{display: 'inline-flex', width: 'auto', maxWidth: '100%'}}
      >
        {label}
      </DisplayString>
    </Box>
  )

  return (
    <Box sx={{px: 2, py: 1.5, minWidth: 0, overflow: 'hidden'}}>
      <Typography variant='body2'>
        {event === 'request' ? (
          <>
            You have been offered ownership of {resourceLabel}{' '}
            <Box component='span' sx={{whiteSpace: 'nowrap'}}>
              <Link
                to={
                  resourceType === 'group'
                    ? '/groups/$groupId'
                    : '/projects/$projectId'
                }
                params={
                  resourceType === 'group'
                    ? {groupId: resourceId}
                    : {projectId: resourceId}
                }
                style={{fontWeight: 600}}
              >
                {truncatedLabel}
              </Link>
              .
            </Box>
          </>
        ) : (
          <>
            Ownership transfer for {resourceLabel}{' '}
            <Box component='span' sx={{whiteSpace: 'nowrap'}}>
              <Link
                to={
                  resourceType === 'group'
                    ? '/groups/$groupId'
                    : '/projects/$projectId'
                }
                params={
                  resourceType === 'group'
                    ? {groupId: resourceId}
                    : {projectId: resourceId}
                }
                style={{fontWeight: 600}}
              >
                {truncatedLabel}
              </Link>
              .
            </Box>{' '}
            was refused.
          </>
        )}
      </Typography>
    </Box>
  )
}
