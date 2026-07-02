import {Box, Typography} from '@mui/material'
import {Link} from '@tanstack/react-router'

import DisplayString from '../values/utils/DisplayString'

type OwnershipNotificationProps = {
  uploadId: string
  uploadName?: string
  event: 'request' | 'refused'
}

export function OwnershipNotification({
  uploadId,
  uploadName,
  event,
}: OwnershipNotificationProps) {
  const label = uploadName || uploadId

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
            You have been offered ownership of{' '}
            <Box component='span' sx={{whiteSpace: 'nowrap'}}>
              <Link
                to='/projects/$projectId'
                params={{projectId: uploadId}}
                style={{fontWeight: 600}}
              >
                {truncatedLabel}
              </Link>
              .
            </Box>
          </>
        ) : (
          <>
            Ownership transfer for{' '}
            <Box component='span' sx={{whiteSpace: 'nowrap'}}>
              <Link
                to='/projects/$projectId'
                params={{projectId: uploadId}}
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
