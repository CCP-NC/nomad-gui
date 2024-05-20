import {Box} from '@mui/material'
import {PropsWithChildren, useEffect} from 'react'

import {SxProps} from '../../utils/types'
import useDevTools from './useDevTools'

export type DevToolsTabProps = PropsWithChildren<{
  toolKey: string
}> &
  SxProps

export default function DevToolsTab({children, toolKey, sx}: DevToolsTabProps) {
  const {registerTool, unregisterTool} = useDevTools()

  useEffect(() => {
    registerTool(toolKey, <Box sx={sx}>{children}</Box>)
    return () => unregisterTool(toolKey)
  }, [registerTool, unregisterTool, toolKey, children, sx])

  return ''
}
