import {IconButton, Tooltip} from '@mui/material'
import React from 'react'

import {ActionSchema} from '../../hooks/useActions'
import InfoCard from '../cards/InfoCard'
import {ActionsIcon, PinIcon} from '../misc/icons'

function PinAction({onPin}: {onPin?: () => void}) {
  return (
    <Tooltip title={'Unpin action'}>
      <IconButton
        size='small'
        aria-label='pin'
        color={'primary'}
        onClick={() => onPin?.()}
      >
        <PinIcon />
      </IconButton>
    </Tooltip>
  )
}

export const ActionCard = React.memo(function ActionCard({
  action,
  onPin,
  onClick,
}: {
  action: ActionSchema
  onPin?: () => void
  onClick?: (id: string) => void
}) {
  return (
    <InfoCard
      height={145}
      title={action.name || action.action_id}
      subheader={`Runs on ${action.task_queue}`}
      description={action.description}
      avatar={<ActionsIcon sx={{fontSize: '30px', color: 'primary.main'}} />}
      onClick={() => onClick?.(action.action_id)}
      actions={[<PinAction key='pin' onPin={onPin} />]}
    />
  )
})
