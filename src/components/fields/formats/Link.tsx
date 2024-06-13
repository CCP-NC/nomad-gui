import {Input} from '@mui/material'
import React, {ChangeEvent, useCallback} from 'react'

import Control from '../../Control'
import useProps from '../utils/useProps'
import {FormatProps} from './format'

type LinkProps = FormatProps & {
  /**
   * The component responsible for navigation
   */
  component: React.ElementType
  /**
   * The path passed to the navigation component
   */
  href: string
}

/**
 * A component to create a link based on its children.
 */
const Link = React.memo(function Link(props: LinkProps) {
  const {
    component,
    href,
    children,
    value,
    helperText,
    placeholder,
    error,
    onChange,
    editable,
    sx,
    ...childProps
  } = useProps<LinkProps>(props)

  if (!React.isValidElement(children)) {
    throw new Error(`The provided children is not a valid element.`)
  }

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
      {React.createElement(
        component,
        {
          href: href,
          sx: {
            display: 'contents',
            alignItems: 'center',
            width: 'fit-content',
            maxWidth: 'inherit',
            ...sx,
          },
        },
        React.cloneElement(children, {...childProps}),
      )}
    </Control>
  )
})

Link.displayName = 'Link'

export default Link
