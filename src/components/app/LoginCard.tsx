import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Stack,
  Typography,
} from '@mui/material'

import useAuth from '../../hooks/useAuth'
import {LockIcon} from '../misc/icons'

export default function LoginCard({pageLabel}: {pageLabel?: string}) {
  const auth = useAuth()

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
      <Card sx={{maxWidth: 420, width: '100%'}} data-testid='login-card'>
        <CardContent>
          <Stack spacing={2} alignItems='center' textAlign='center'>
            <Stack spacing={1} direction='row' alignItems='center'>
              <LockIcon sx={{fontSize: '2.5rem'}} />
              <Typography variant='h1'>Sign in required</Typography>
            </Stack>
            <Typography>
              Please sign in to view {pageLabel ?? 'this page'}.
            </Typography>
          </Stack>
        </CardContent>
        <CardActions>
          <Button
            variant='contained'
            fullWidth
            onClick={() =>
              auth.signinRedirect({redirect_uri: window.location.href})
            }
            data-testid='login-button'
          >
            Sign in
          </Button>
        </CardActions>
      </Card>
    </Box>
  )
}
