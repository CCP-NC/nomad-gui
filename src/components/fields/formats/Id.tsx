import {Input} from '@mui/material'
import React, {ChangeEvent, useCallback, useMemo} from 'react'

import Control from '../../Control'
import DisplayString from '../../DisplayString'
import useProps from '../utils/useProps'
import {FormatProps} from './format'

type IdProps = FormatProps & {
  /**
   * Determines the number of characters for abbreviated Id.
   */
  abbreviated?: number
}

/**
 * A component to display IDs by using the monospace font
 */
const Id = React.memo(function Id(props: IdProps) {
  const {
    value,
    abbreviated,
    onChange,
    helperText,
    placeholder,
    error,
    editable,
    sx,
  } = useProps<IdProps>(props)

  const formattedValue = useMemo(() => {
    const id = value
      ? typeof value == 'number'
        ? value.toString()
        : value
      : ''
    return abbreviated ? (id as string).slice(0, abbreviated) : id
  }, [value, abbreviated])

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (onChange) {
        onChange(event.target.value)
      }
    },
    [onChange],
  )

  if (editable) {
    return (
      <Control className={'Format-root'} error={error} helperText={helperText}>
        <Input
          value={value}
          autoFocus
          onChange={handleChange}
          inputProps={{style: {padding: 0}}}
          placeholder={placeholder}
          error={!!error}
          fullWidth
        />
      </Control>
    )
  }

  return (
    <Control className={'Format-root'} error={error} helperText={helperText}>
      <DisplayString
        tooltip={abbreviated ? (value as string) : undefined}
        monospace
        sx={sx}
      >
        {formattedValue}
      </DisplayString>
    </Control>
  )
})

Id.displayName = 'Id'

export default Id
