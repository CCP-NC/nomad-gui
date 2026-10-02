import {Chip, Tooltip, useTheme} from '@mui/material'

export function IncludedChip() {
  const theme = useTheme()

  return (
    <Tooltip title={'Included from another project.'}>
      <Chip
        label='included'
        sx={{
          background: 'transparent',
          color: theme.palette.text.secondary,
          border: 1,
          borderRadius: 3,
          padding: 0.5,
        }}
        size='small'
      />
    </Tooltip>
  )
}
