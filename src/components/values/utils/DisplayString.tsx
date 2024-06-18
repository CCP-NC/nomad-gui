import {Tooltip, Typography, TypographyProps} from '@mui/material'
import {CSSProperties, useLayoutEffect, useRef, useState} from 'react'
import {useWindowSize} from 'react-use'

import {assert} from '../../../utils/utils'

export type DisplayStringProps = {
  /**
   * Determines where the ellipsis should be placed.
   */
  ellipsis?: 'left' | 'right'
  /**
   * A placeholder to show when there is only an empty string.
   */
  placeholder?: string
  /**
   * The optional tooltip. By default, it shows the full string if
   * the component is overflowing.
   */
  tooltip?: string
} & Pick<TypographyProps, 'variant' | 'sx' | 'children' | 'color'>

/**
 * A allows to display a simple unwrapped string with ellipsis and tooltip.
 */
export default function DisplayString({
  ellipsis = 'right',
  placeholder = '',
  tooltip,
  sx = {},
  children,
  ...typographyProps
}: DisplayStringProps) {
  const typographyRef = useRef<HTMLElement>(null)
  const typographySX = {
    ...sx,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    ...(ellipsis === 'left' && {
      direction: 'rtl',
      textAlign: 'left',
      '&::before': {
        content: '"‎"',
      },
    }),
  } as CSSProperties

  const [isOverflowing, setIsOverflowing] = useState(false)
  const windowSize = useWindowSize()

  useLayoutEffect(() => {
    const el = typographyRef.current
    assert(el !== null, 'Typography ref has to be set')

    setIsOverflowing(
      el.clientWidth < el.scrollWidth || el.clientHeight < el.scrollHeight,
    )
  }, [windowSize.width, windowSize.height, setIsOverflowing, typographyRef])

  const showPlaceholder = children === '' || children === undefined

  const typographyElement = (
    <Typography
      ref={typographyRef}
      noWrap
      {...typographyProps}
      sx={{
        ...(showPlaceholder && {color: 'text.disabled'}),
        ...typographySX,
      }}
    >
      {showPlaceholder ? placeholder : children}
    </Typography>
  )

  if (tooltip || isOverflowing) {
    return <Tooltip title={tooltip || children}>{typographyElement}</Tooltip>
  } else {
    return typographyElement
  }
}
