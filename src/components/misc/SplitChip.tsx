import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import {ReactNode} from 'react'

interface SplitChipProps {
  firstLabel?: string
  secondLabel?: string
  firstIcon?: ReactNode
  secondIcon?: ReactNode
  firstColor?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning'
  secondColor?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning'
}

export default function SplitChip({
  firstLabel,
  secondLabel,
  firstIcon,
  secondIcon,
  firstColor = 'default',
  secondColor = 'default',
}: SplitChipProps) {
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        borderRadius: '16px',
        overflow: 'hidden',
      }}
    >
      <Chip
        icon={firstIcon as React.ReactElement}
        label={firstLabel}
        size='small'
        color={firstColor}
        sx={{
          borderRadius: 0,
          '& .MuiChip-label': {
            display: firstLabel ? 'block' : 'none',
          },
          '& .MuiChip-icon': {
            ml: '8px',
            mr: firstLabel ? undefined : '4px',
          },
        }}
      />

      <Divider
        orientation='vertical'
        flexItem
        sx={{
          backgroundColor: 'rgba(0, 0, 0, 0.23)',
        }}
      />

      <Chip
        icon={secondIcon as React.ReactElement}
        label={secondLabel}
        size='small'
        color={secondColor}
        sx={{
          borderRadius: 0,
          '& .MuiChip-label': {
            display: secondLabel ? 'block' : 'none',
            mr: '4px',
          },
          '& .MuiChip-icon': {
            ml: secondLabel ? undefined : '4px',
            mr: secondLabel ? undefined : '8px',
          },
        }}
      />
    </Box>
  )
}
