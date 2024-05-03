import {SxProps} from '@mui/material'
import {Box} from '@mui/system'
import {PropsWithChildren, useEffect} from 'react'

import useDevTools from './useDevTools'

export type DevToolsTabProps = PropsWithChildren & {
  value: string
  sx?: SxProps
}

export default function DevToolsTab({children, value, sx}: DevToolsTabProps) {
  const {registerTab, unregisterTab} = useDevTools()

  useEffect(() => {
    registerTab(value, <Box sx={sx}>{children}</Box>)
    return () => unregisterTab(value)
  }, [registerTab, unregisterTab, value, children, sx])

  return ''
}
