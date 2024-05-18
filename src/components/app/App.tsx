import {LinearProgress} from '@mui/material'
import Box from '@mui/material/Box'
import CssBaseline from '@mui/material/CssBaseline'
import * as React from 'react'

import {SxProps} from '../../utils/types'
import Outlet from '../routing/Outlet'
import useRoute from '../routing/useRoute'

export function LoadingIndicator({sx}: SxProps) {
  const {isLoading} = useRoute()
  if (!isLoading) {
    return null
  }
  return <LinearProgress sx={sx} />
}

export default function App({children}: React.PropsWithChildren) {
  return (
    <>
      <CssBaseline />
      <LoadingIndicator
        sx={{position: 'absolute', top: -1, left: -1, right: -1}}
      />
      <Box component='main' sx={{height: '100%'}}>
        {children || <Outlet />}
      </Box>
    </>
  )
}
