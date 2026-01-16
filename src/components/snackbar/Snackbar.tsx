import {Alert, Grow, IconButton, Stack, Theme} from '@mui/material'

import {CloseIcon} from '../misc/icons'
import {SnackbarItem} from './SnackbarContext'
import {useSnackbar} from './useSnackbar'

const SNACKBAR_MARGIN = 2

/*
  Component that renders snackbars at the bottom-right corner of the screen. It uses the
  useSnackbar hook to get the list of snackbars and the dismiss function, and is different
  from the default MUI Snackbar because it supports multiple messages.
*/
export const SnackBar = () => {
  const {snackbars, dismissSnackbar} = useSnackbar()

  return (
    <Stack
      spacing={1}
      sx={{
        position: 'fixed',
        bottom: (theme: Theme) => theme.spacing(SNACKBAR_MARGIN),
        right: (theme: Theme) => theme.spacing(SNACKBAR_MARGIN),
        zIndex: (theme: Theme) => theme.zIndex.snackbar,
      }}
    >
      {snackbars.map((snackbar: SnackbarItem) => (
        <Grow key={snackbar.id} in>
          <Alert
            severity={snackbar.variant}
            variant='filled'
            sx={{
              '.MuiAlert-icon': {display: 'flex', alignItems: 'center'},
            }}
            action={
              <IconButton
                size='small'
                aria-label='close'
                color='inherit'
                onClick={() => dismissSnackbar(snackbar.id)}
              >
                <CloseIcon fontSize='small' />
              </IconButton>
            }
          >
            {snackbar.message}
          </Alert>
        </Grow>
      ))}
    </Stack>
  )
}

export default SnackBar
