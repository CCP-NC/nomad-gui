import {Box} from '@mui/material'
import {PropsWithChildren, useEffect} from 'react'

import {SxProps} from '../../utils/types'
import useDevTools from './useDevTools'

export type DevToolsTabProps = PropsWithChildren<{
  toolKey: string
}> &
  SxProps

export default function DevToolsTab({children, toolKey, sx}: DevToolsTabProps) {
  const {registerTab, unregisterTab} = useDevTools()

  useEffect(() => {
    registerTab(toolKey, <Box sx={sx}>{children}</Box>)
    return () => unregisterTab(toolKey)
  }, [registerTab, unregisterTab, toolKey, children, sx])

  return ''
}
