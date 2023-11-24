import {Box, FormHelperText, InputLabel} from '@mui/material'
import React, {PropsWithChildren, createContext, useContext} from 'react'

import {SxProps} from '../../../utils/types'
import {Tensor} from '../MatrixControl/MatrixControl'
import Value from '../Value/Value'

interface FieldContextProps {
  value?: string | number | Tensor
  editable?: boolean
  fullWidth?: boolean
  onChange?: (value?: string, index?: number | number[]) => void
}

const FieldContext = createContext<FieldContextProps | undefined>(undefined)

interface ValueProps {
  /**
   * The raw value of the component
   */
  label?: string
  /**
   * The raw value of the component
   */
  value?: string | number | Tensor
  /**
   * The value content will fill all available horizontal space.
   */
  fullWidth?: boolean
  /**
   * A control could be customized with an additional Icon Button.
   */
  action?: React.ReactNode
  /**
   * Set field as editable
   */
  editable?: boolean
  /**
   * Set helper text
   */
  helperText?: string
  /**
   * Show error
   */
  error?: boolean
  /**
   * Customize the render of the raw value
   */
  render?: (value?: string | number | Tensor) => React.ReactNode
  /**
   * Set field as editable
   */
  onChange?: (value?: string, index?: number | number[]) => void
}

/**
 * A control designed to display values in various ways, such as plain text, numbers, date-time, or monospace IDs.
 * It allows you to customize the display of a value based on your specific requirements and add additional actions
 * to it. It can be configured to display its content differently based on its children.
 */
const Field = function Field(props: PropsWithChildren<ValueProps> & SxProps) {
  const {
    label,
    value,
    helperText,
    fullWidth,
    error,
    children,
    action,
    editable,
    onChange,
    render,
    sx,
  } = props

  return (
    <FieldContext.Provider value={{value, fullWidth, editable, onChange}}>
      <Box width={'100%'}>
        {label && (
          <InputLabel error={error} sx={{fontSize: '0.9em'}}>
            {label}
          </InputLabel>
        )}
        {render ? (
          render(value)
        ) : (
          <Value
            value={value as string | number | undefined}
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
    </FieldContext.Provider>
  )
}

const useFieldContext = () => {
  return useContext(FieldContext) || {}
}

export {useFieldContext}
export default Field
