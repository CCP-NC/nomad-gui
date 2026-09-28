import {Box, Typography} from '@mui/material'
import {Link} from '@tanstack/react-router'

import {UserNotification} from './UserNotifications'
import {ServerNotification} from './useNotificationStream'

const processLabels: Record<string, string> = {
  _process_upload: 'Processing',
  _publish_upload: 'Publishing',
  _publish_externally: 'External publishing',
  _edit_metadata: 'Metadata edit',
  _import_bundle: 'Import',
}

export function toProjectProcessUserNotification(
  notification: ServerNotification,
): UserNotification | undefined {
  const {resource_type, resource_id, resource_name, process, result, message} =
    notification.data
  if (
    resource_type !== 'upload' ||
    typeof resource_id !== 'string' ||
    typeof process !== 'string' ||
    (result !== 'success' && result !== 'failure')
  ) {
    return undefined
  }

  return {
    id: notification.id,
    createdAt: notification.created_at,
    message: (
      <Box sx={{px: 2, py: 1.5, minWidth: 0, overflowWrap: 'anywhere'}}>
        <Typography variant='body2'>
          {processLabels[process] || 'Job'} for project{' '}
          <Link
            to='/projects/$projectId'
            params={{projectId: resource_id}}
            style={{fontWeight: 600}}
          >
            {typeof resource_name === 'string' && resource_name
              ? resource_name
              : resource_id}
          </Link>{' '}
          {result === 'success' ? 'completed successfully.' : 'failed.'}
        </Typography>
      </Box>
    ),
  }
}
