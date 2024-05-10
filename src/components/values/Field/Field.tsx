import {Box, FormHelperText, InputLabel} from '@mui/material'
import {partition} from 'lodash'
import React, {PropsWithChildren} from 'react'

import {SxProps} from '../../../utils/types'
import List from '../List/List'
import Matrix from '../Matrix/Matrix'
import Value from '../Value/Value'
import UnitProvider, {UnitProps} from '../units/UnitProvider'
import {ValueType} from '../utils'
import {fieldContext} from './useField'

export type FieldProps = PropsWithChildren<
  {
    /**
     * The raw value of the component
     */
    label?: string
    /**
     * The raw value of the component
     */
    value?: ValueType
    /**
     * Set field as editable
     */
    editable?: boolean
    /**
     * Set helper text
     */
    helperText?: string
    /**
     * Fires when the value is changed
     */
    onChange?: (value?: ValueType) => void
    /**
     * The value content will fill all available horizontal space.
     */
    fullWidth?: boolean
    /**
     * A control could be customized with an additional Icon Button.
     */
    action?: React.ReactNode
    /**
     * Show error
     */
    error?: boolean
  } & UnitProps &
    SxProps
>

/**
 * A control designed to display values in various ways, such as plain text, numbers, date-time, or monospace IDs.
 * It allows you to customize the display of a value based on your specific requirements and add additional actions
 * to it. It can be configured to display its content differently based on its children.
 */
const Field = function Field(props: FieldProps) {
  const {
    label,
    value,
    unit,
    valueUnit,
    onUnitChanged,
    helperText,
    fullWidth,
    error,
    children,
    action,
    editable,
    onChange,
    sx,
  } = props

  const childrenElements = React.Children.toArray(children)
  const [[layoutComponent], fieldActions] = partition(
    childrenElements,
    (child) => {
      return (
        React.isValidElement(child) &&
        typeof child.type !== 'string' &&
        (child.type.name === List.name || child.type.name === Matrix.name)
      )
    },
  )

  return (
    <UnitProvider
      unit={unit}
      valueUnit={valueUnit}
      onUnitChanged={onUnitChanged}
    >
      <fieldContext.Provider value={{value, fullWidth, editable, onChange}}>
        <Box width={fullWidth ? '100%' : undefined}>
          {label && (
            <InputLabel
              error={error}
              shrink
              variant='standard'
              sx={{marginBottom: '-4px'}}
            >
              <Value
                value={value}
                fullWidth={fullWidth}
                action={layoutComponent ? action : undefined}
                sx={sx}
              >
                {label}
                {layoutComponent && fieldActions}
              </Value>
            </InputLabel>
          )}
          {layoutComponent ? (
            layoutComponent
          ) : (
            <Value
              value={value}
              fullWidth={fullWidth}
              error={error}
              action={action}
              sx={sx}
            >
              {children}
            </Value>
          )}
          {helperText && (
            <FormHelperText error={error} sx={{fontSize: '.8em'}}>
              {helperText}
            </FormHelperText>
          )}
        </Box>
      </fieldContext.Provider>
    </UnitProvider>
  )
}

export default Field
