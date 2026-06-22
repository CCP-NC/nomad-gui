import {Box, useTheme} from '@mui/material'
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
  const theme = useTheme()

  const chipSx = (color?: SplitChipProps['firstColor']) => {
    if (!color) return {}
    const colors = theme.status[color] || theme.status.default
    return {
      backgroundColor: `${colors.background}`,
      color: `${colors.text}`,
      '& .MuiSvgIcon-root': {
        color: `${colors.text}`,
      },
      borderColor: theme.status[color].border,
    }
  }

  const wrapperSx = {
    display: 'inline-flex',
    alignItems: 'center',
    borderRadius: '16px',
    overflow: 'hidden',
    border: `1px solid ${theme.status[firstColor].border}`,
    '& .MuiChip-root:first-child': chipSx(firstColor),
    '& .MuiDivider-root': {
      backgroundColor: `${theme.status[firstColor].border}`,
    },
    '& .MuiChip-root:last-child': chipSx(secondColor),
  }

  return (
    <Box sx={wrapperSx}>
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
      <Divider orientation='vertical' flexItem />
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
