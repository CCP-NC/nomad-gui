import {PropsWithChildren, useCallback, useState} from 'react'

import useProps from '../utils/useProps'
import FieldFormControl from './LayoutControl'
import LayoutProps from './LayoutProps'

export type ValueProps<Value = unknown> = LayoutProps<Value> & PropsWithChildren

/**
 * A layout component that can edit or show a single value.
 */
export default function Value<Value = unknown>(props: ValueProps<Value>) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const {helperText, label, onError, error, ...formatProps} =
    useProps<ValueProps<Value>>(props)

  const [childError, setChildError] = useState<string | undefined>()
  const handleError = useCallback(
    (error: string | undefined) => {
      setChildError(error)
    },
    [setChildError],
  )
  return (
    <FieldFormControl
      error={error || !!childError}
      helperText={childError || helperText}
      label={label}
      onError={handleError}
      {...formatProps}
    />
  )
}
