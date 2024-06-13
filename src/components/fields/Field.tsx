import React from 'react'

import {LayoutProps} from './layouts/layout'
import {UnitProps} from './utils/UnitProvider'
import useProps, {propsContext} from './utils/useProps'

export type FieldProps = UnitProps &
  LayoutProps & {
    label?: string
    tooltip?: string
    helperText?: string
    error?: boolean
  }

/**
 * A control designed to display values in various ways, such as plain text, numbers, date-time, or monospace IDs.
 * It allows you to customize the display of a value based on your specific requirements and add additional actions
 * to it. It can be configured to display its content differently based on its children.
 */
export default function Field(props: FieldProps) {
  const {children, ...fieldProps} = useProps<FieldProps>(props)

  return (
    <propsContext.Provider value={fieldProps}>{children}</propsContext.Provider>
  )
}
