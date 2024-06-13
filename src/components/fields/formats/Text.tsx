import {Input} from '@mui/material'
import React, {ChangeEvent, useCallback} from 'react'

import Control from '../../Control'
import DisplayString from '../../DisplayString'
import useProps from '../utils/useProps'
import {FormatProps} from './format'

type TextProps = FormatProps & {
  /**
   * To enable text truncation on left or right
   */
  ellipsis?: 'left' | 'right'
  /**
   * monospace font
   */
  monospace?: boolean
}

/**
 * A component to display text which optionally could be used as link
 */
const Text = React.memo(function Text(props: TextProps) {
  const {
    value,
    onChange,
    helperText,
    error,
    placeholder,
    editable,
    ellipsis,
    monospace,
    sx,
  } = useProps<TextProps>(props)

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
          placeholder={placeholder}
          onChange={handleChange}
          inputProps={{style: {padding: 0}}}
          error={!!error}
          fullWidth
          sx={sx}
        />
      </Control>
    )
  }

  return (
    <Control className={'Format-root'} error={error} helperText={helperText}>
      <DisplayString
        monospace={monospace}
        ellipsis={ellipsis || 'right'}
        sx={{
          alignItems: 'center',
          width: 'fit-content',
          maxWidth: 'inherit',
          color:
            value === undefined || (value === '' && placeholder)
              ? 'gray'
              : undefined,
          ...sx,
        }}
      >
        {value === undefined || value === '' ? placeholder : value}
      </DisplayString>
    </Control>
  )
})

Text.displayName = 'Text'

export default Text
