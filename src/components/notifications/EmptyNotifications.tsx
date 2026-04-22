import {Box, Typography} from '@mui/material'

export type EmptyNotificationsProps = {
  label: string
}

export function EmptyNotifications({label}: EmptyNotificationsProps) {
  return (
    <Box sx={{p: 3, textAlign: 'center'}}>
      <Typography variant='body2' color='text.secondary'>
        {label}
      </Typography>
    </Box>
  )
}
