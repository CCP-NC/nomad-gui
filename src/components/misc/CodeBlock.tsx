import {Box, BoxProps, Theme} from '@mui/material'
import {ReactNode} from 'react'

import CopyToClipboard from './CopyToClipboard'

export type CodeSurfaceProps = {
  /** Copied by the button anchored to the block. No button when undefined. */
  copyValue?: string
  children: ReactNode
} & BoxProps

export function CodeSurface({
  copyValue,
  children,
  sx,
  ...boxProps
}: CodeSurfaceProps) {
  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: 1,
        bgcolor: 'action.hover',
        overflow: 'hidden',
        ...sx,
      }}
      {...boxProps}
    >
      {copyValue !== undefined && (
        <Box
          sx={(theme: Theme) => ({
            position: 'absolute',
            top: theme.spacing(1),
            right: theme.spacing(1),
            height: 32,
            zIndex: 1,
          })}
        >
          <CopyToClipboard value={copyValue} />
        </Box>
      )}
      {children}
    </Box>
  )
}

export type CodeBlockProps = {
  code: string
  preSx?: BoxProps['sx']
  /** Shown instead of the raw `code`, which is still what gets copied. */
  children?: ReactNode
} & Omit<BoxProps, 'children'>

export default function CodeBlock({
  code,
  preSx,
  children,
  ...surfaceProps
}: CodeBlockProps) {
  return (
    <CodeSurface copyValue={code} {...surfaceProps}>
      <Box
        component='pre'
        sx={{
          m: 0,
          p: 2,
          pr: 7,
          overflowX: 'auto',
          whiteSpace: 'pre',
          fontFamily: 'monospace',
          ...preSx,
        }}
      >
        {children ?? code}
      </Box>
    </CodeSurface>
  )
}
