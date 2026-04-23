import {Chip} from '@mui/material'

import {PersonalAccessToken} from '../../models/patModels'
import {getPersonalAccessTokenStatus} from './utils'

/**
 * Renders the PAT status chip with status-specific colors.
 */
export default function StatusChip({token}: {token: PersonalAccessToken}) {
  const status = getPersonalAccessTokenStatus(token)
  const sx =
    status === 'Active'
      ? {
          color: 'success.main',
          borderColor: 'success.main',
        }
      : status === 'Expiring'
        ? {
            color: 'warning.main',
            borderColor: 'warning.main',
          }
        : status === 'Expired'
          ? {
              color: 'common.black',
              borderColor: 'common.black',
            }
          : // revoked
            {
              color: 'error.main',
              borderColor: 'error.main',
            }

  return <Chip label={status} size='small' variant='outlined' sx={sx} />
}
