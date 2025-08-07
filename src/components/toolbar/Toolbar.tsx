import {Box, Stack} from '@mui/material'
import React, {PropsWithChildren, forwardRef} from 'react'

import {SxProps} from '../../utils/types'

export type ToolbarProps = PropsWithChildren<{
  actions?: React.ReactNode
}> &
  SxProps

const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(function (
  {actions, children, sx},
  ref,
) {
  return (
    <Stack
      ref={ref}
      direction='row'
      spacing={1}
      sx={sx}
      data-testid='toolbar'
      width='500'
    >
      {children}
      <Box sx={{flexGrow: 1}} />
      {actions}
    </Stack>
  )
})

Toolbar.displayName = 'Toolbar'

export default Toolbar
