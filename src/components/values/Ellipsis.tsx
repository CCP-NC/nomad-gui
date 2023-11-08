import {Tooltip, Typography} from '@mui/material'
import React, {useLayoutEffect, useRef, useState} from 'react'

import {SxProps} from '../../utils/types'

interface EllipsisProps {
  /**
   * The value that may include text overflow.
   */
  children: React.ReactNode
  /**
   * Determine the position of ellipsis
   */
  ellipsis?: 'left' | 'right'
  /**
   * monospace font
   */
  monospace?: boolean
}

const ellipsisStyles = {
  ellipsis: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  ellipsisFront: {
    direction: 'rtl',
    textAlign: 'left',
    '&::before': {
      content: '"‎"',
    },
  },
}

/**
 * Component for displaying text that should be truncated with an Ellipsis
 * either in front of the text or after the text.
 */
const Ellipsis: React.FC<EllipsisProps & SxProps> = ({
  ellipsis,
  monospace,
  children,
  sx,
}) => {
  const ref = useRef<HTMLInputElement>(null)
  const [overflow, setOverflow] = useState(false)

  const defaultSx = {
    ...(ellipsis && ellipsisStyles.ellipsis),
    ...(ellipsis === 'left' && ellipsisStyles.ellipsisFront),
  } as React.CSSProperties

  useLayoutEffect(() => {
    setOverflow(
      !!ref?.current && ref?.current?.offsetWidth < ref?.current?.scrollWidth,
    )
  }, [ref])

  return (
    <Tooltip title={overflow ? children : undefined}>
      <Typography
        variant={monospace ? 'monospace' : undefined}
        noWrap={!!ellipsis}
        sx={sx ? {...defaultSx, ...sx} : defaultSx}
        ref={ref}
      >
        {children}
      </Typography>
    </Tooltip>
  )
}

Ellipsis.defaultProps = {
  ellipsis: 'right',
}

export default Ellipsis
