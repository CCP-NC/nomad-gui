import {Checkbox, FormControlLabel} from '@mui/material'
import {ChangeEvent, useCallback} from 'react'

import {assert} from '../../../utils/utils'
import {ValueFormControl} from '../containers/ContainerControl'
import {ControlProps} from '../containers/ContainerProps'
import useProps from '../utils/useProps'
import EnumRadio, {EnumRadioProps} from './EnumRadio'
import PrimitiveProps, {DynamicPrimitiveProps} from './PrimitiveProps'
import Text from './Text'

export type BooleanProps = PrimitiveProps<boolean | undefined> &
  Pick<EnumRadioProps, 'allowNone'> & {
    /**
     * The visualization variant.
     * Default: `'radio'`
     */
    variant?: 'radio' | 'checkbox'
  }

export type DynamicBooleanProps = DynamicPrimitiveProps &
  Pick<BooleanProps, 'allowNone' | 'variant'>

export default function Boolean(props: BooleanProps) {
  const {
    value,
    onChange,
    validate,
    variant = 'radio',
    componentProps,
    ...enumProps
  } = useProps<BooleanProps & ControlProps>(props)

  assert(value === undefined || typeof value === 'boolean', 'Invalid value')
  const enumValue = value === undefined ? undefined : value ? 'true' : 'false'

  const validationResult = validate
    ? validate(value)
    : {values: ['true', 'false']}
  const values = validationResult.values ?? ['true', 'false']

  const handleChange = useCallback(
    (value: string | undefined) => {
      if (value === undefined) {
        onChange?.(undefined)
      } else {
        onChange?.(value === 'true')
      }
    },
    [onChange],
  )

  const handleCheckboxChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>, checked: boolean) => {
      onChange?.(checked)
    },
    [onChange],
  )

  if (variant === 'checkbox') {
    const showEdit =
      enumProps.edit === undefined ? enumProps.editable : enumProps.edit

    if (showEdit) {
      const {onError, onEditChange, inputId, ...controlProps} = enumProps
      return (
        <ValueFormControl variant='standard' {...controlProps}>
          <FormControlLabel
            sx={{marginTop: enumProps.label ? 2 : 0}}
            control={
              <Checkbox
                checked={value === true}
                onChange={handleCheckboxChange}
                inputProps={{id: inputId}}
                indeterminate={
                  value === undefined || value === null ? true : false
                }
                {...componentProps}
              />
            }
            label={enumProps.label || ''}
          />
        </ValueFormControl>
      )
    } else {
      return (
        <Text
          value={value === undefined ? undefined : value ? 'true' : 'false'}
          {...enumProps}
        />
      )
    }
  }

  return (
    <EnumRadio
      row
      values={values}
      value={enumValue}
      onChange={handleChange}
      {...enumProps}
    />
  )
}
