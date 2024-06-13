import {PropsWithChildren, useCallback, useState} from 'react'

import {SxProps} from '../../../utils/types'
import useProps from '../utils/useProps'
import ContainerControl from './ContainerControl'
import ContainerProps, {DynamicContainerProps} from './ContainerProps'

export type ValueProps<Value = unknown> = ContainerProps<Value, Value> &
  PropsWithChildren &
  SxProps

export type DynamicValueProps = Pick<
  ValueProps,
  keyof DynamicContainerProps | 'sx'
>

/**
 * A container that can edit or display a single primitive value.
 */
export default function Value<Value = unknown>(props: ValueProps<Value>) {
  const {
    helperText,
    label,
    onError,
    error,
    renderValue,
    children,
    sx = {},
    ...PrimitiveProps
  } = useProps(props)
  const [childError, setChildError] = useState<string | undefined>()
  const handleError = useCallback(
    (error: string | undefined) => {
      setChildError(error)
    },
    [setChildError],
  )
  return (
    <ContainerControl
      error={error || !!childError}
      helperText={childError || helperText}
      label={label}
      onError={handleError}
      sx={sx}
      {...PrimitiveProps}
    >
      {renderValue?.(PrimitiveProps)}
      {children}
    </ContainerControl>
  )
}
