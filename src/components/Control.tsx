import {Box, FormHelperText, InputLabel} from '@mui/material'
import React from 'react'

import DisplayString from './DisplayString'
import {FieldProps} from './fields/Field'
import useProps from './fields/utils/useProps'

type ControlProps = FieldProps & {
  actions?: React.ReactNode
  className?: string
}

export default function Control(props: ControlProps) {
  const {
    className,
    label,
    helperText,
    actions,
    fullWidth,
    error,
    children,
    tooltip,
    sx,
  } = useProps<ControlProps>(props)

  return (
    <Box
      className={className}
      maxWidth={'100%'}
      width={fullWidth ? '100%' : undefined}
    >
      {label && (
        <Box display={'flex'} alignItems='center'>
          <InputLabel
            error={error}
            variant='standard'
            sx={{marginBottom: '-4px'}}
          >
            <DisplayString size={'small'} tooltip={tooltip} sx={sx}>
              {label}
            </DisplayString>
          </InputLabel>
          {actions}
        </Box>
      )}
      {children}
      {helperText && (
        <FormHelperText error={error} sx={{fontSize: '.8em'}}>
          {helperText}
        </FormHelperText>
      )}
    </Box>
  )
}
