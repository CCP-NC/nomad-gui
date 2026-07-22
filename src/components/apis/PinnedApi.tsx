import {Box, ListItemIcon, ListItemText, Typography} from '@mui/material'
import React from 'react'

import {
  findApiEntryPoint,
  useApiEntryPoints,
} from '../../hooks/useApiEntryPoints'
import {
  ApiDocumentationAction,
  ApiOpenInNewTabAction,
  ApiViewAction,
} from '../../pages/apis/ApiActions'
import ListItemContent from '../list/ListItemContent'
import {ApiIcon} from '../misc/icons'

export type PinnedApiProps = {
  id: string
  title: string
  subtitle?: string
}

/**
 * Component for displaying a pinned API. The row itself is not clickable;
 * launch actions are exposed as buttons (mirroring the NORTH tools design).
 */
export default React.memo(function PinnedApi({
  id,
  title,
  subtitle,
}: PinnedApiProps) {
  const apis = useApiEntryPoints()
  const api = findApiEntryPoint(apis, id)

  return (
    <ListItemContent>
      <ListItemIcon sx={{minWidth: 'auto'}}>
        <ApiIcon fontSize='small' color='primary' />
      </ListItemIcon>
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
      {subtitle && (
        <Typography
          variant='caption'
          color='text.secondary'
          sx={{whiteSpace: 'nowrap', flexShrink: 0}}
        >
          {subtitle}
        </Typography>
      )}
      {api && (
        <Box>
          <ApiDocumentationAction api={api} />
          <ApiOpenInNewTabAction api={api} />
          <ApiViewAction api={api} />
        </Box>
      )}
    </ListItemContent>
  )
})
