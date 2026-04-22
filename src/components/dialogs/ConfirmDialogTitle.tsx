import {Box, DialogTitle, Typography} from '@mui/material'
import {ReactNode} from 'react'

interface ConfirmDialogTitleProps {
  title: string
  subtitle: ReactNode
  step?: number
  nSteps?: number
}

/**
 * Dialog title for multi-step dialogs, showing a title, subtitle, and step progress
 * indicator.
 */
export default function ConfirmDialogTitle({
  title,
  subtitle,
  step,
  nSteps,
}: ConfirmDialogTitleProps) {
  return (
    <DialogTitle
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
      }}
    >
      <Box>
        {title}
        {typeof subtitle === 'string' ? (
          <Typography variant='subtitle1'>{subtitle}</Typography>
        ) : (
          subtitle
        )}
      </Box>
      {step != null && nSteps != null && (
        <Typography
          variant='body2'
          color='text.secondary'
          sx={{whiteSpace: 'nowrap', ml: 2}}
        >
          Step {step} of {nSteps}
        </Typography>
      )}
    </DialogTitle>
  )
}
