import {Box, BoxProps, Theme} from '@mui/material'

import CopyToClipboard from './CopyToClipboard'

type CodeBlockProps = {
  code: string
  preSx?: BoxProps['sx']
} & BoxProps

export default function CodeBlock({
  code,
  preSx,
  sx,
  ...boxProps
}: CodeBlockProps) {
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
      <Box
        sx={(theme: Theme) => ({
          position: 'absolute',
          top: theme.spacing(1),
          right: theme.spacing(1),
          height: 32,
          zIndex: 1,
        })}
      >
        <CopyToClipboard value={code} />
      </Box>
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
        {code}
      </Box>
    </Box>
  )
}
