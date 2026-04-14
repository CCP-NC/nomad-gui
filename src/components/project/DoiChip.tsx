import {Chip, Stack, useTheme} from '@mui/material'

import VisibleOnHover from '../misc/VisibleOnHover'
import CopyToClipboard from '../values/actions/CopyToClipboard'

type DoiChipProps = {
  doiId: string
}

export function DoiChip({doiId}: DoiChipProps) {
  const theme = useTheme()
  const fullId = `https://doi.org/${doiId}`

  return (
    <VisibleOnHover container>
      <Stack direction='row' alignItems='center'>
        <Chip
          component='a'
          href={fullId}
          clickable
          label={fullId}
          sx={{
            fontFamily: 'Monospace',
            background: theme.palette.info.background,
            color: theme.palette.info.main,
            bordercolor: theme.palette.info.main,
            border: 1,
            borderRadius: 3,
            padding: 0.5,
          }}
          size='small'
        />
        <CopyToClipboard value={fullId} visibleOnHover={true} />
      </Stack>
    </VisibleOnHover>
  )
}
