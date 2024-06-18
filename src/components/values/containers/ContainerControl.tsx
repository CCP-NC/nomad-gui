import {
  Box,
  FormControl,
  FormHelperText,
  InputLabel,
  styled,
} from '@mui/material'
import {PropsWithChildren} from 'react'

import {SxProps} from '../../../utils/types'
import PropsProvider from '../utils/PropsProvider'
import ContainerProps from './ContainerProps'

const InputLabelWithAdornments = styled(InputLabel)(({theme}) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  '& .MuiChip-root': {
    marginBottom: 2,
    marginLeft: theme.spacing(0.5),
  },
  '& .MuiIconButton-root': {
    marginBottom: 2,
  },
}))

export type ContainerControlProps<Value = unknown> = ContainerProps<Value> &
  PropsWithChildren &
  SxProps

export default function ContainerControl<Value = unknown>({
  sx = {},
  ...props
}: ContainerControlProps<Value>) {
  const {children, label, helperText, focused, adornments, ...primitiveProps} =
    props
  const {fullWidth, error} = primitiveProps
  return (
    <PropsProvider {...primitiveProps}>
      <FormControl
        fullWidth={fullWidth}
        variant='standard'
        error={error}
        focused={focused}
      >
        {label && (
          <InputLabelWithAdornments shrink htmlFor='input'>
            {label}
            {adornments}
          </InputLabelWithAdornments>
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
    </PropsProvider>
  )
}
