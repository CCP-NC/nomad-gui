import {Box, FormControl, FormHelperText, InputLabel} from '@mui/material'
import {PropsWithChildren} from 'react'

import {SxProps} from '../../../utils/types'
import {propsContext} from '../utils/useProps'
import LayoutProps from './LayoutProps'

export type LayoutControlProps<Value = unknown> = LayoutProps<Value> &
  PropsWithChildren &
  SxProps

export default function LayoutControl<Value = unknown>({
  sx = {},
  ...props
}: LayoutControlProps<Value>) {
  const {children, label, helperText, focused, ...formatProps} = props
  const {fullWidth, error} = formatProps
  return (
    <propsContext.Provider value={formatProps}>
      <FormControl
        fullWidth={fullWidth}
        variant='standard'
        error={error}
        focused={focused}
      >
        {label && (
          <InputLabel shrink htmlFor='input'>
            {label}
          </InputLabel>
        )}
        <Box
          sx={{
            marginTop: label ? 2 : 0,
            display: 'flex',
            flexDirection: 'row',
            ...sx,
          }}
        >
          {children}
        </Box>
        {helperText && <FormHelperText>{helperText}</FormHelperText>}
      </FormControl>
    </propsContext.Provider>
  )
}
