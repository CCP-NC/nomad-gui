import React, {PropsWithChildren} from 'react'

import {SxProps} from '../../../../utils/types'

type LinkValueProps = {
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
const Link = function NomadLink(
  props: PropsWithChildren<LinkValueProps> & SxProps,
) {
  const {component, href, children, sx} = props

  return React.createElement(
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
    children,
  )
}

export default Link
