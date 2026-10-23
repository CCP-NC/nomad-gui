import {Box, Button, Tooltip} from '@mui/material'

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
          aria-label='Save'
          onClick={() => void save()}
          startIcon={<SaveIcon />}
          sx={{
            minWidth: {xs: 36, sm: 64},
            px: {xs: 1, sm: 2},
            '& .MuiButton-startIcon': {
              mr: {xs: 0, sm: 1},
              ml: {xs: 0, sm: -0.5},
            },
          }}
        >
          <Box component='span' sx={{display: {xs: 'none', sm: 'inline'}}}>
            Save
          </Box>
        </Button>
      </span>
    </Tooltip>
  )
}
