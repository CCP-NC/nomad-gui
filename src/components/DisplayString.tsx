import {Tooltip, Typography} from '@mui/material'
import React, {PropsWithChildren, useEffect, useRef, useState} from 'react'

import {SxProps} from '../utils/types'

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

type DisplayStringProps = PropsWithChildren<{
  /**
   * Determine the position of ellipsis
   */
  ellipsis?: 'left' | 'right'
  /**
   * monospace font
   */
  monospace?: boolean
  /**
   * font size
   */
  size?: 'inherit' | 'large' | 'medium' | 'small'
  /**
   * font color
   */
  color?: 'inherit' | 'primary' | 'secondary' | 'default' | string
  /**
   * hover helper text
   */
  tooltip?: string
}> &
  SxProps

/**
 * Component for displaying text that should be truncated with an DisplayString
 * either in front of the text or after the text.
 */
export default function DisplayString({
  ellipsis,
  monospace,
  size,
  color,
  tooltip,
  children,
  sx,
}: DisplayStringProps) {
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
    <Tooltip
      title={
        overflow ? (
          tooltip ? (
            <span
              dangerouslySetInnerHTML={{
                __html: `<b>${children}<b/><br/>${tooltip}`,
              }}
            />
          ) : (
            children
          )
        ) : (
          tooltip
        )
      }
    >
      <Typography
        noWrap
        sx={{
          alignItems: 'center',
          width: '100%',
          maxWidth: 'inherit',
          overflow: 'hidden',
          fontSize: size,
          color: color,
          fontFamily: monospace
            ? ['Roboto Mono', 'monospace'].join(',')
            : undefined,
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
