import {Box, SxProps, Theme, Typography} from '@mui/material'
import React from 'react'

type DropZoneProps = {
  rootProps?: React.HTMLAttributes<HTMLDivElement>
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>
  isDragActive?: boolean
  children: React.ReactNode
  activeLabel?: string
  sx?: SxProps<Theme>
}

/**
 * Shared visual shell for file upload drop zones.
 */
export default function DropZone({
  rootProps,
  inputProps,
  isDragActive = false,
  children,
  activeLabel = 'Drop file to upload',
  sx,
}: DropZoneProps) {
  return (
    <Box sx={[{position: 'relative'}, sx]}>
      <div {...rootProps}>
        <input {...inputProps} />
        {isDragActive && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.28)',
              border: '2px dashed',
              borderColor: 'primary.main',
              borderRadius: 1,
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <Typography color='common.white'>{activeLabel}</Typography>
          </Box>
        )}
        {children}
      </div>
    </Box>
  )
}
