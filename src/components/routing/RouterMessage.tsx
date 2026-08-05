import {
  Box,
  Card,
  CardActions,
  CardContent,
  Stack,
  Typography,
} from '@mui/material'

export default function RouterMessage({
  title,
  message,
  icon,
  action,
}: {
  title?: string
  message?: string
  icon?: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <Box
      sx={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Card
        sx={{maxWidth: 420, width: '100%', color: 'primary'}}
        data-testid='login-card'
      >
        <CardContent>
          <Stack spacing={2} alignItems='center' textAlign='center'>
            <Stack spacing={1} direction='row' alignItems='center'>
              {icon}
              <Typography variant='h1'>{title}</Typography>
            </Stack>
            <Typography>{message}</Typography>
          </Stack>
        </CardContent>
        {action && <CardActions>{action}</CardActions>}
      </Card>
    </Box>
  )
}
