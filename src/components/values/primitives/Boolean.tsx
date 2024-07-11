import {FormControlLabel, Radio, RadioGroup} from '@mui/material'
import {ChangeEvent, useCallback} from 'react'

import {ValueFormControl} from '../containers/ContainerControl'
import {ControlProps} from '../containers/ContainerProps'
import useProps from '../utils/useProps'
import PrimitiveProps, {DynamicPrimitiveProps} from './PrimitiveProps'
import Text from './Text'

export type BooleanProps = PrimitiveProps<boolean | undefined> & {
  /**
   * If true, the editable component will offer a `placeholder`, e.g.
   * "no value" option.
   */
  allowNone?: boolean
}

export type DynamicBooleanProps = DynamicPrimitiveProps &
  Pick<BooleanProps, 'allowNone'>

export default function Boolean(props: BooleanProps) {
  const {allowNone, value, onChange, edit, editable, onError, ...controlProps} =
    useProps<BooleanProps & ControlProps>(props)
  const {label, placeholder} = controlProps
  const showEdit = edit === undefined ? editable : edit

  let stringValue
  if (value === undefined) {
    if (allowNone && showEdit) {
      stringValue = 'noValue'
    } else {
      stringValue = undefined
    }
  } else {
    stringValue = value ? 'true' : 'false'
  }

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>, value: string) => {
      if (value === 'noValue') {
        onChange?.(undefined)
      } else {
        onChange?.(value === 'true')
      }
    },
    [onChange],
  )

  if (showEdit) {
    return (
      <ValueFormControl variant='standard' {...controlProps}>
        <RadioGroup
          sx={{marginTop: label ? 2 : 0}}
          row
          value={stringValue}
          onChange={handleChange}
        >
          <FormControlLabel value='true' control={<Radio />} label='true' />
          <FormControlLabel value='false' control={<Radio />} label='false' />
          {allowNone && (
            <FormControlLabel
              value='noValue'
              control={<Radio />}
              label={placeholder || 'no value'}
            />
          )}
        </RadioGroup>
      </ValueFormControl>
    )
  } else {
    return <Text value={stringValue} {...controlProps} />
  }
}
