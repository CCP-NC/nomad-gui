import {Tooltip, Typography} from '@mui/material'
import React, {PropsWithChildren, useEffect, useRef, useState} from 'react'

import {SxProps} from '../../../utils/types'

type EllipsisProps = {
  /**
   * Determine the position of ellipsis
   */
  ellipsis?: 'left' | 'right'
  /**
   * monospace font
   */
  monospace?: boolean
  /**
   * custom tooltip
   */
  tooltip?: string
}

const ellipsisStyles = {
  ellipsis: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  } as React.CSSProperties,
  ellipsisFront: {
    direction: 'rtl',
    textAlign: 'left',
    '&::before': {
      content: '"‎"',
    },
  } as React.CSSProperties,
}

/**
 * Component for displaying text that should be truncated with an DisplayString
 * either in front of the text or after the text.
 */
const Ellipsis = function Ellipsis(
  props: PropsWithChildren<EllipsisProps> & SxProps,
) {
  const {ellipsis, monospace, tooltip, children, sx} = props
  const ref = useRef<HTMLInputElement>(null)
  const [overflow, setOverflow] = useState(false)

  useEffect(() => {
    const typographyRef = ref?.current
    const observer = new ResizeObserver((entries) => {
      if (entries) {
        setOverflow(
          !!typographyRef &&
            typographyRef?.offsetWidth < typographyRef?.scrollWidth,
        )
      }
    })
    if (typographyRef) {
      observer.observe(typographyRef)
    }
    return () => {
      typographyRef && observer.unobserve(typographyRef)
    }
  }, [])

  return (
    <Tooltip title={tooltip || (overflow ? children : undefined)}>
      <Typography
        variant={monospace ? 'monospace' : undefined}
        noWrap
        sx={{
          width: 'fit-content',
          maxWidth: 'inherit',
          ...ellipsisStyles.ellipsis,
          ...(ellipsis === 'left' && ellipsisStyles.ellipsisFront),
          ...sx,
        }}
        ref={ref}
      >
        {children}
      </Typography>
    </Tooltip>
  )
}

export default Ellipsis
