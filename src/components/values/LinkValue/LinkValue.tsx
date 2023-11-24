import React, {PropsWithChildren} from 'react'

import {SxProps} from '../../../utils/types'

interface LinkValueProps {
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
const LinkValue = function LinkValue(
  props: PropsWithChildren<LinkValueProps> & SxProps,
) {
  const {component, href, children, sx} = props

  const defaultSx: React.CSSProperties = {
    display: 'contents',
    alignItems: 'center',
    width: 'fit-content',
    maxWidth: 'inherit',
  }

  return React.createElement(
    component,
    {href: href, sx: sx ? {...defaultSx, ...sx} : defaultSx},
    children,
  )
}

export default LinkValue
