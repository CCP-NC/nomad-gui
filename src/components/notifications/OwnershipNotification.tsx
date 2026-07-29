import {Box, Typography} from '@mui/material'
import {Link} from '@tanstack/react-router'

import DisplayString from '../values/utils/DisplayString'

type OwnershipNotificationProps = {
  resourceType: 'upload' | 'group'
  resourceId: string
  resourceName?: string
  event: 'request' | 'refused'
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
              {resourceType === 'group' ? (
                <Link
                  to='/groups/$groupId'
                  params={{groupId: resourceId}}
                  style={{fontWeight: 600}}
                >
                  {truncatedLabel}
                </Link>
              ) : (
                <Link
                  to='/projects/$projectId'
                  params={{projectId: resourceId}}
                  style={{fontWeight: 600}}
                >
                  {truncatedLabel}
                </Link>
              )}
              .
            </Box>
          </>
        ) : (
          <>
            Ownership transfer for {resourceLabel}{' '}
            <Box component='span' sx={{whiteSpace: 'nowrap'}}>
              {resourceType === 'group' ? (
                <Link
                  to='/groups/$groupId'
                  params={{groupId: resourceId}}
                  style={{fontWeight: 600}}
                >
                  {truncatedLabel}
                </Link>
              ) : (
                <Link
                  to='/projects/$projectId'
                  params={{projectId: resourceId}}
                  style={{fontWeight: 600}}
                >
                  {truncatedLabel}
                </Link>
              )}
              .
            </Box>{' '}
            was refused.
          </>
        )}
      </Typography>
    </Box>
  )
}
