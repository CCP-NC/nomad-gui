import {Autocomplete as AutocompleteMUI, TextField} from '@mui/material'
import React, {useCallback, useEffect} from 'react'

import {ValueFormControl} from '../containers/ContainerControl'
import {ControlProps} from '../containers/ContainerProps'
import useProps from '../utils/useProps'
import PrimitiveProps from './PrimitiveProps'
import Text, {TextProps} from './Text'

export interface AutocompleteProps
  extends
    PrimitiveProps<string | undefined>,
    ControlProps,
    Omit<
      TextProps,
      'value' | 'onChange' | 'onSubmit' | 'onInputChange' | 'variant'
    > {
  /**
   * If true, the component will allow an empty (no value) selection.
   */
  allowNone?: boolean
  /**
   * If true, users can enter values that are not in the provided suggestions.
   */
  allowCustom?: boolean
  /**
   * The list of suggestion values.
   */
  values: string[]
  /**
   * When true, renders a variant suitable for a table cell.
   */
  table?: boolean
  /**
   * Optional props for the underlying input.
   */
  inputProps?: TextProps['inputProps']
  /**
   * Optional ref for the input element.
   */
  inputRef?: TextProps['inputRef']
  /**
   * Optional id for the input element.
   */
  inputId?: string
}

export default function Autocomplete(props: AutocompleteProps) {
  const {
    allowNone,
    allowCustom,
    values,
    value,
    onChange,
    edit,
    editable,
    onError,
    table,
    error,
    inputRef,
    inputProps,
    inputId,
    ...textProps
  } = useProps<AutocompleteProps>(props)

  const {label, placeholder, ...controlProps} = textProps

  const showEdit = edit === undefined ? editable : edit

  useEffect(() => {
    if (!allowCustom && value && !values.includes(value)) {
      onError?.(`Invalid value: ${value}`)
    }
  }, [allowCustom, value, values, onError])

  const handleChange = useCallback(
    (event: React.SyntheticEvent, newValue: string | null) => {
      if (newValue === null || newValue === '') {
        onChange?.(undefined)
        return
      }
      if (!allowCustom && !values.includes(newValue)) {
        onError?.(`Invalid value: ${newValue}`)
        return
      }
      onChange?.(newValue)
    },
    [onChange, onError, values, allowCustom],
  )

  if (!showEdit) {
    return <Text value={value} {...textProps} />
  }

  return (
    <ValueFormControl variant='standard' {...controlProps}>
      <AutocompleteMUI
        freeSolo={!!allowCustom}
        disableClearable={!allowNone}
        disablePortal
        fullWidth
        options={values}
        autoSelect={false}
        blurOnSelect={false}
        value={value ?? null}
        onChange={handleChange}
        renderInput={(params) => (
          <TextField
            {...params}
            InputProps={{
              ...params.InputProps,
              disableUnderline: table,
              id: inputId,
              ...inputProps,
            }}
            inputProps={{
              ...params.inputProps,
              role: 'combobox',
              onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                params.inputProps.onBlur?.(e)
                if (
                  !allowCustom &&
                  e.target.value &&
                  !values.includes(e.target.value)
                ) {
                  onError?.(`Invalid value: ${e.target.value}`)
                }
              },
            }}
            placeholder={placeholder}
            variant={table ? 'standard' : 'filled'}
            size='small'
            margin='none'
            label={label}
            hiddenLabel={!label}
            inputRef={inputRef}
          />
        )}
      />
    </ValueFormControl>
  )
}
