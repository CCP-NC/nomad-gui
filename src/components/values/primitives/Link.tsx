import {IconButton, Link as MuiLink} from '@mui/material'
import React, {useCallback, useState} from 'react'

import {OpenLink} from '../../icons'
import useProps from '../utils/useProps'
import PrimitiveProps from './PrimitiveProps'
import Text, {DynamicTextProps, TextProps} from './Text'

export type LinkProps = {
  linkComponent?: React.ComponentType<{href: string}>
} & PrimitiveProps<string | undefined> &
  Omit<TextProps, 'value' | 'onChange'>

export type DynamicLinkProps = Pick<LinkProps, keyof DynamicTextProps>

function isValidUrl(stringValue: string) {
  let urlValue
  try {
    urlValue = new URL(stringValue)
  } catch (_) {
    return false
  }
  if (urlValue.protocol !== 'http:' && urlValue.protocol !== 'https:') {
    return false
  }
  return true
}

/**
 * A primitive for displaying and editing URLs that are displayed as links.
 */
export default function Link({linkComponent = MuiLink, ...props}: LinkProps) {
  const {value, onChange, onError, ...textProps} = useProps(props)
  const {editable, error} = textProps
  const [stringValue, setStringValue] = useState(value)

  const handleChange = useCallback(
    (stringValue: string | undefined) => {
      if (!stringValue) {
        onChange?.(undefined)
      } else {
        if (stringValue && !isValidUrl(stringValue)) {
          onError?.('Invalid URL')
        } else {
          onError?.(undefined)
          onChange?.(stringValue)
        }
      }
      setStringValue(stringValue || '')
    },
    [onChange, onError],
  )

  const handleOpen = useCallback(() => {
    window.open(value, '_blank')?.focus()
  }, [value])

  const textElement = (
    <Text
      value={stringValue}
      onChange={handleChange}
      {...textProps}
      inputProps={{
        endAdornment: (
          <IconButton size='small' onClick={handleOpen} disabled={error}>
            <OpenLink />
          </IconButton>
        ),
      }}
    />
  )

  if (editable || !isValidUrl(value)) {
    return textElement
  } else {
    return React.createElement(linkComponent, {href: value}, textElement)
  }
}
