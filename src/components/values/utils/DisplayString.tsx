import {Box, Tooltip, Typography, TypographyProps} from '@mui/material'
import {useCallback, useLayoutEffect, useRef, useState} from 'react'
import {useResizeDetector} from 'react-resize-detector'

export type DisplayStringProps = {
  /**
   * Determines where the ellipsis should be placed.
   */
  ellipsis?: 'left' | 'right'

  /**
   * A placeholder to show when there is only an empty string.
   */
  placeholder?: string | React.ReactNode

  /**
   * The optional tooltip. By default, it shows the full string if
   * the component is overflowing.
   */
  tooltip?: string

  /**
   * The optional end adornment renders at the end of the string.
   */
  endAdornment?: React.ReactNode

  /**
   * Controls whether the end adornment is attached to the text (`inline`) or
   * pushed to the far right edge (`edge`) when there is extra horizontal room.
   */
  endAdornmentPlacement?: 'edge' | 'inline'

  /**
   * The optional href if component is a respective Link component
   */
  href?: string

  /**
   * The optional to if component is a respective Link component
   */
  to?: string

  /**
   * Click handler
   */
  onClick?: React.MouseEventHandler<HTMLElement>
} & Pick<TypographyProps, 'variant' | 'sx' | 'children' | 'color' | 'component'>

/**
 * A allows to display a simple unwrapped string with ellipsis and tooltip.
 */
export default function DisplayString({
  ellipsis = 'right',
  placeholder = <i>unavailable</i>,
  tooltip,
  sx = {},
  endAdornment,
  endAdornmentPlacement = 'edge',
  children,
  ...typographyProps
}: DisplayStringProps) {
  const typographyRef = useRef<HTMLElement>(null)
  const {width} = useResizeDetector({targetRef: typographyRef})

  const [isOverflowing, setIsOverflowing] = useState(false)

  const updateOverflow = useCallback(() => {
    const el = typographyRef.current
    if (!el) return
    // Keep a small tolerance for sub-pixel rounding differences.
    setIsOverflowing(el.scrollWidth - el.clientWidth > 1)
  }, [])

  useLayoutEffect(() => {
    updateOverflow()
  }, [width, children, endAdornment, ellipsis, updateOverflow])

  const showPlaceholder = children === '' || children === undefined
  const tooltipTitle = tooltip || (isOverflowing ? children : '')

  const typographyElement = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        gap: 1,
        alignItems: 'center',
        minWidth: 0,
        width: '100%',
        ...sx,
      }}
    >
      <Tooltip title={tooltipTitle}>
        <Typography
          ref={typographyRef}
          noWrap
          {...typographyProps}
          sx={{
            ...(showPlaceholder && {color: 'text.disabled'}),
            ...(endAdornmentPlacement === 'edge'
              ? {flex: 1}
              : {flexGrow: 0, flexShrink: 1, maxWidth: '100%'}),
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            ...(ellipsis === 'left' && {
              direction: 'rtl',
              textAlign: 'left',
              '&::before': {
                content: '"‎"',
              },
            }),
          }}
        >
          {showPlaceholder ? placeholder : children}
        </Typography>
      </Tooltip>
      {endAdornment && (
        <Box sx={{display: 'flex', flexDirection: 'row', flexWrap: 'nowrap'}}>
          {endAdornment}
        </Box>
      )}
    </Box>
  )

  return typographyElement
}
