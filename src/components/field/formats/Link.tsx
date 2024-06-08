import {Link as MuiLink} from '@mui/material'
import React, {useCallback, useState} from 'react'

import useProps from '../utils/useProps'
import FormatProps from './FormatProps'
import Text, {TextProps} from './Text'

type LinkProps = {
  linkComponent?: React.ComponentType<{href: string}>
} & FormatProps<string> &
  Omit<TextProps, 'value' | 'onChange'>

function isValidUrl(stringValue?: string) {
  if (!stringValue) {
    return false
  }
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
 * A format for URLs that are displayed as links.
 */
export default function Link({linkComponent = MuiLink, ...props}: LinkProps) {
  const {value, onChange, onError, ...textProps} = useProps(props)
  const {editable} = textProps
  const [stringValue, setStringValue] = useState(value)

  const handleChange = useCallback(
    (stringValue: string | undefined) => {
      if (stringValue && !isValidUrl(stringValue)) {
        onError?.('Invalid URL')
      } else {
        onError?.(undefined)
        onChange?.(stringValue || '')
      }
      setStringValue(stringValue || '')
    },
    [onChange, onError],
  )

  const textElement = (
    <Text value={stringValue} onChange={handleChange} {...textProps} />
  )

  if (editable || !isValidUrl(value)) {
    return textElement
  } else {
    return React.createElement(linkComponent, {href: value}, textElement)
  }
}
