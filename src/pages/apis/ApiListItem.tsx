import {Box, ListItemIcon, ListItemText, Typography} from '@mui/material'
import React from 'react'

import ListItemBase from '../../components/list/ListItemBase'
import ListItemContent from '../../components/list/ListItemContent'
import {ApiIcon} from '../../components/misc/icons'
import {APIEntryPoint} from '../../models/configModels'
import {
  ApiConfigAction,
  ApiDocumentationAction,
  ApiPinAction,
} from './ApiActions'

export type ApiListItemProps = {
  api: APIEntryPoint
  pinned?: boolean
  onPin?: () => void
}

export default React.memo(function ApiListItem({
  api,
  pinned,
  onPin,
}: ApiListItemProps) {
  return (
    <ListItemBase>
      <ListItemContent>
        <ListItemIcon sx={{minWidth: 'auto'}}>
          <ApiIcon fontSize='small' color='primary' />
        </ListItemIcon>
        <ListItemText
          primary={
            <Typography
              variant='body1'
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {api.name ?? api.id}
            </Typography>
          }
          secondary={
            api.description ? (
              <Typography
                variant='body2'
                color='text.secondary'
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  display: 'block',
                }}
              >
                {api.description}
              </Typography>
            ) : undefined
          }
        />
        <Box sx={{display: 'flex', alignItems: 'center', flexShrink: 0}}>
          <ApiDocumentationAction api={api} />
          <ApiConfigAction api={api} />
          <ApiPinAction pinned={pinned} onPin={onPin} />
        </Box>
      </ListItemContent>
    </ListItemBase>
  )
})
