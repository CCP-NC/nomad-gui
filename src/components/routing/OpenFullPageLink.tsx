import {Link, LinkProps} from '@mui/material'
import {Link as RouterLink} from '@tanstack/react-router'
import React from 'react'

export interface OpenFullPageLinkProps extends Omit<
  LinkProps,
  'to' | 'component'
> {
  /**
   * The path to navigate to.
   */
  to: string
  /**
   * The text to display.
   * @default 'Open full page'
   */
  label?: string
}

/**
 * A reusable link component that displays "Open full page" (by default) and navigates to a given path.
 * Primarily used in preview drawers and banners.
 */
const OpenFullPageLink = React.forwardRef<
  HTMLAnchorElement,
  OpenFullPageLinkProps
>(({to, label = 'Open full page', sx, children, ...props}, ref) => {
  return (
    <Link
      component={RouterLink}
      to={to}
      sx={{mr: 1.5, fontWeight: 500, ...sx}}
      ref={ref}
      {...props}
    >
      {children || label}
    </Link>
  )
})

OpenFullPageLink.displayName = 'OpenFullPageLink'

export default OpenFullPageLink
