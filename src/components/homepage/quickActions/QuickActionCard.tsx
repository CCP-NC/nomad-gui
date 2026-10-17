import {
  Box,
  ButtonBase,
  CircularProgress,
  Paper,
  Typography,
} from '@mui/material'
import {ReactNode} from 'react'

export type QuickActionCardProps = {
  /** Icon shown at the top of the card. */
  icon: ReactNode
  /** Primary label shown below the icon. */
  label: string
  /** Called when the card is clicked. */
  onClick?: () => void
  /** When set, a circular progress indicator replaces the icon. A number
   *  renders determinate progress (0-100), `true` renders indeterminate. */
  progress?: number | boolean
  /** Disables interaction and dims the card. */
  disabled?: boolean
  /** When true, the card uses a dashed border to signal a drop target. */
  dashed?: boolean
}

export default function QuickActionCard({
  icon,
  label,
  onClick,
  progress,
  disabled,
  dashed,
}: QuickActionCardProps) {
  return (
    <Paper
      variant='outlined'
      sx={{
        height: '100%',
        borderStyle: dashed ? 'dashed' : 'solid',
        overflow: 'hidden',
      }}
    >
      <ButtonBase
        onClick={onClick}
        disabled={disabled}
        sx={{
          width: '100%',
          height: '100%',
          minHeight: 100,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <Box
          sx={{
            height: 28,
            color: 'primary.main',
            '& .MuiSvgIcon-root': {fontSize: 28},
            '& img': {height: 24, width: 24, objectFit: 'contain'},
          }}
        >
          {progress ? (
            <CircularProgress
              size={24}
              variant={
                typeof progress === 'number' ? 'determinate' : 'indeterminate'
              }
              value={typeof progress === 'number' ? progress : undefined}
            />
          ) : (
            icon
          )}
        </Box>
        <Typography variant='body2' color='text.primary'>
          {label}
        </Typography>
      </ButtonBase>
    </Paper>
  )
}
