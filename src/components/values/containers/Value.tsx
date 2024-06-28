import {Stack} from '@mui/material'
import {PropsWithChildren} from 'react'

import VisibleOnHover from '../../VisibleOnHover'
import ContainerControl from './ContainerControl'
import ContainerProps, {DynamicContainerProps} from './ContainerProps'

export type ValueProps<Value = unknown> = ContainerProps<Value> &
  PropsWithChildren

export type DynamicValueProps = Pick<ValueProps, keyof DynamicContainerProps>

/**
 * A container that can edit or display a single primitive value.
 */
export default function Value<Value = unknown>({
  children,
  renderValue,
  ...props
}: ValueProps<Value>) {
  return (
    <VisibleOnHover container>
      <ContainerControl controls='helperText' {...props}>
        <Stack
          direction='row'
          spacing={1}
          alignItems='center'
          sx={{width: '100%'}}
        >
          {renderValue?.()}
          {children}
        </Stack>
      </ContainerControl>
    </VisibleOnHover>
  )
}
