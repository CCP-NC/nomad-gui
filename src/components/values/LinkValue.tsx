import React, {PropsWithChildren} from 'react'

import {SxProps} from '../../utils/types'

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
const LinkValue: React.FC<PropsWithChildren<LinkValueProps> & SxProps> = ({
  component,
  href,
  children,
  sx,
}) => {
  return React.createElement(component, {href: href, sx: sx}, children)
}

export default LinkValue
