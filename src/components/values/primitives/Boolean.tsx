import {Button, ButtonGroup, Checkbox, FormControlLabel} from '@mui/material'
import {ChangeEvent, useCallback} from 'react'

import {assert} from '../../../utils/utils'
import {ValueFormControl} from '../containers/ContainerControl'
import {ControlProps} from '../containers/ContainerProps'
import useProps from '../utils/useProps'
import type {EnumRadioProps} from './EnumRadio'
import PrimitiveProps, {DynamicPrimitiveProps} from './PrimitiveProps'
import Text from './Text'

/**
 * Custom display labels for the boolean states, e.g. from the `boolean_labels`
 * ELN annotation.
 */
export type BooleanLabels = Partial<
  Record<'true' | 'false' | 'undefined', string>
>

export type BooleanProps = PrimitiveProps<boolean | undefined> &
  Pick<EnumRadioProps, 'allowNone'> & {
    /**
     * The visualization variant.
     * Default: `'radio'`
     */
    variant?: 'radio' | 'checkbox'
    /**
     * Custom labels shown instead of the default ones.
     */
    labels?: BooleanLabels
  }

export type DynamicBooleanProps = DynamicPrimitiveProps &
  Pick<BooleanProps, 'allowNone' | 'variant' | 'labels'>

export default function Boolean(props: BooleanProps) {
  const {
    value,
    onChange,
    validate: _validate,
    variant = 'radio',
    labels,
    componentProps,
    ...enumProps
  } = useProps<BooleanProps & ControlProps>(props)

  assert(value === undefined || typeof value === 'boolean', 'Invalid value')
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

  const showEdit =
    enumProps.edit === undefined ? enumProps.editable : enumProps.edit

  // The display text is a string, it must not be checked by the boolean
  // validate function that the text would otherwise inherit from the context.
  const displayText = (
    <Text
      value={
        value === undefined
          ? labels?.undefined
          : value
            ? (labels?.true ?? 'true')
            : (labels?.false ?? 'false')
      }
      {...enumProps}
      validate={undefined}
    />
  )

  if (variant === 'checkbox') {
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
      return displayText
    }
  }

  if (!showEdit) {
    return displayText
  }

  const {label, onError, onEditChange, inputId, ...controlProps} = enumProps
  return (
    <ValueFormControl variant='standard' {...controlProps}>
      <div style={{display: 'flex', alignItems: 'center', gap: 4}}>
        <ButtonGroup
          id={inputId}
          aria-label={label || 'Boolean value'}
          sx={{
            marginTop: label ? 2 : 0,
            '& .MuiButton-root': {
              textTransform: 'none',
              ...(value === undefined && {
                color: 'text.secondary',
                borderColor: 'action.disabled',
              }),
            },
          }}
        >
          <Button
            type='button'
            variant={value === true ? 'contained' : 'outlined'}
            aria-pressed={value === true}
            onClick={() => handleChange('true')}
          >
            {labels?.true ?? 'Yes'}
          </Button>
          <Button
            type='button'
            variant={value === false ? 'contained' : 'outlined'}
            aria-pressed={value === false}
            onClick={() => handleChange('false')}
          >
            {labels?.false ?? 'No'}
          </Button>
        </ButtonGroup>
        <Button
          type='button'
          variant='text'
          disabled={value === undefined}
          sx={{
            textTransform: 'none',
            fontWeight: 'normal',
            textDecoration: value === undefined ? 'none' : 'underline',
            ...(value === undefined && {color: 'text.secondary'}),
          }}
          onClick={() => handleChange(undefined)}
        >
          {value === undefined ? (labels?.undefined ?? 'Not set') : 'Clear'}
        </Button>
      </div>
    </ValueFormControl>
  )
}
