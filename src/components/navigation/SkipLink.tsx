import Box from '@mui/material/Box'
import {Theme} from '@mui/material/styles'
import React, {forwardRef, useCallback} from 'react'

import {SxProps} from '../../utils/types'

export interface SkipLinksProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode
  className?: string
  sx?: SxProps
}

/**
 * Container for one or more skip links positioned at the top of the viewport.
 * Remains hidden until any link inside receives keyboard focus (`:focus-within`),
 * at which point it slides smoothly into view.
 */
export const SkipLinks = forwardRef<HTMLElement, SkipLinksProps>(
  function SkipLinks({children, className, sx, ...props}, ref) {
    return (
      <Box
        ref={ref}
        component='nav'
        aria-label='Skip links'
        className={className}
        sx={[
          (theme: Theme) => ({
            position: 'fixed',
            top: theme.spacing(2),
            left: theme.spacing(2),
            zIndex: theme.zIndex.tooltip + 100,
            display: 'flex',
            flexDirection: 'row',
            gap: theme.spacing(1),
            transform: 'translateY(-200%)',
            transition: theme.transitions.create('transform', {
              duration: theme.transitions.duration.shortest,
            }),
            '&:focus-within': {
              transform: 'translateY(0)',
            },
            // Reset standalone positioning when inside the container
            '& > [data-skip-link]': {
              position: 'static',
              transform: 'none',
              transition: 'none',
            },
          }),
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...props}
      >
        {children}
      </Box>
    )
  },
)

export interface SkipLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /**
   * The DOM ID of the target element to focus when activated.
   * Defaults to 'main-content'.
   */
  targetId?: string
  /**
   * The label text for the skip link.
   * Defaults to 'Skip to main content'.
   */
  children?: React.ReactNode
  className?: string
  sx?: SxProps
}

/**
 * An accessible skip link that allows keyboard users to bypass blocks of repeated
 * content (such as global navigation or headers). Hidden offscreen by default,
 * it becomes visible on focus and shifts focus to the target element on activation.
 */
export const SkipLink = forwardRef<HTMLAnchorElement, SkipLinkProps>(
  function SkipLink(
    {
      targetId = 'main-content',
      children = 'Skip to main content',
      onClick,
      onKeyDown,
      className,
      sx,
      ...props
    },
    ref,
  ) {
    const handleActivate = useCallback(
      (event: React.SyntheticEvent) => {
        const target = document.getElementById(targetId)
        if (target) {
          event.preventDefault()
          target.focus()
          target.scrollIntoView?.({block: 'start'})
        }
      },
      [targetId],
    )

    const handleClick = useCallback(
      (event: React.MouseEvent<HTMLAnchorElement>) => {
        handleActivate(event)
        onClick?.(event)
      },
      [handleActivate, onClick],
    )

    const handleKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLAnchorElement>) => {
        if (event.key === ' ' || event.key === 'Enter') {
          handleActivate(event)
        }
        onKeyDown?.(event)
      },
      [handleActivate, onKeyDown],
    )

    return (
      <Box
        ref={ref}
        component='a'
        data-skip-link
        href={`#${targetId}`}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={className}
        sx={[
          (theme: Theme) => ({
            display: 'inline-flex',
            alignItems: 'center',
            px: 2,
            py: 1,
            bgcolor: 'background.paper',
            color: 'text.primary',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '0.875rem',
            borderRadius: 1,
            boxShadow: 6,
            border: '2px solid',
            borderColor: 'primary.main',
            cursor: 'pointer',
            // Standalone positioning
            position: 'fixed',
            top: theme.spacing(2),
            left: theme.spacing(2),
            zIndex: theme.zIndex.tooltip + 100,
            transform: 'translateY(-200%)',
            transition: theme.transitions.create('transform', {
              duration: theme.transitions.duration.shortest,
            }),
            '&:focus, &:focus-visible': {
              transform: 'translateY(0)',
              outline: `2px solid ${theme.palette.primary.main}`,
              outlineOffset: '2px',
              backgroundColor: theme.palette.background.paper,
            },
          }),
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...props}
      >
        {children}
      </Box>
    )
  },
)

export default SkipLink
