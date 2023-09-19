import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import {memo} from 'react'
import {useTheme} from '@mui/material/styles'

type ProcessStatusProps = {
  status: string
}

const ProcessStatus = memo(function ProcessStatus({
  status,
}: ProcessStatusProps) {
  const theme = useTheme()

  const getBackgroundColor = () => {
    switch (status) {
      case 'SUCCESS':
        return theme.palette.success.main
      case 'FAILED':
        return theme.palette.error.main
      case 'PROCESS':
        return theme.palette.warning.main
      default:
        return theme.palette.info.main
    }
  }
  const getTextColor = () => {
    switch (status) {
      case 'SUCCESS':
        return theme.palette.success.contrastText
      case 'FAILED':
        return theme.palette.error.contrastText
      case 'PROCESS':
        return theme.palette.warning.contrastText
      default:
        return theme.palette.info.contrastText
    }
  }

  if (!status) {
    return <></>
  }

  return (
    <Box
      sx={{
        bgcolor: getBackgroundColor(),
        p: theme.spacing(0),
        borderRadius: theme.shape.borderRadius,
        textAlign: 'center',
        width: 88,
      }}
    >
      <Typography variant='body2' color={getTextColor()}>
        {status}
      </Typography>
    </Box>
  )
})

export default ProcessStatus
