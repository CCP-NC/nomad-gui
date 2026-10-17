import {Button, Tooltip} from '@mui/material'

import {SaveIcon} from '../misc/icons'
import {useEdit} from './EditProvider'

export default function EditSave() {
  const {canSave, tooltipTitle, save} = useEdit()

  return (
    <Tooltip title={tooltipTitle}>
      <span>
        <Button
          disabled={!canSave}
          variant='contained'
          onClick={() => void save()}
          startIcon={<SaveIcon />}
        >
          Save
        </Button>
      </span>
    </Tooltip>
  )
}
