import {Box, Tooltip, Typography, TypographyProps} from '@mui/material'
import {useLayoutEffect, useRef, useState} from 'react'
import {useResizeDetector} from 'react-resize-detector'

import {useDismissableTooltip} from '../../../hooks/useDismissableTooltip'
import useCopyOnPress from './useCopyOnPress'

export type DisplayStringProps = {
  /**
   * Determines where the ellipsis should be placed. Ignored when ``lines`` is
   * set — multi-line clamp always trims at the end.
   */
  ellipsis?: 'left' | 'right'

  /**
   * Maximum number of lines to render. When unset (default) the component
   * stays single-line with end ellipsis. When set to >= 2 the component
   * wraps and clamps to that many lines via ``-webkit-line-clamp``. The
   * tooltip still shows the full text on overflow in either case.
   */
  lines?: number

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
   * The optional start adornment renders in front of the string. It is
   * used to mark the kind of value that is displayed, e.g. the entity
   * that a reference is pointing to.
   */
  startAdornment?: React.ReactNode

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

  /**
   * type of DisplayString
   */
  type?: 'password'

  /**
   * When set, the displayed string copies this value to the clipboard when
   * it is clicked (or long pressed on touch devices). Do not use this for
   * strings that are links, as the click already navigates.
   */
  copyValue?: string
} & Pick<TypographyProps, 'variant' | 'sx' | 'children' | 'color' | 'component'>

/**
 * A allows to display a simple unwrapped string with ellipsis and tooltip.
 */
export default function DisplayString({
  ellipsis = 'right',
  lines,
  placeholder = <i>unavailable</i>,
  tooltip,
  sx = {},
  startAdornment,
  endAdornment,
  endAdornmentPlacement = 'edge',
  copyValue,
  children,
  ...typographyProps
}: DisplayStringProps) {
  const multiline = lines !== undefined && lines > 1
  const typographyRef = useRef<HTMLElement>(null)
  const {width} = useResizeDetector({targetRef: typographyRef})

  const [isOverflowing, setIsOverflowing] = useState(false)

  useLayoutEffect(() => {
    const el = typographyRef.current
    if (!el) return
    // Keep a small tolerance for sub-pixel rounding differences. In
    // multiline mode the overflow is vertical (line-clamp), so check
    // both axes.
    setIsOverflowing(
      el.scrollWidth - el.clientWidth > 1 ||
        el.scrollHeight - el.clientHeight > 1,
    )
  }, [width, children, startAdornment, endAdornment, ellipsis])

  const showPlaceholder = children === '' || children === undefined
  const tooltipTitle = tooltip || (isOverflowing ? children : '')

  // Rows are often clickable: dismiss the tooltip on the press instead of
  // waiting for the pointer to leave, so that navigating away cannot strand
  // the portaled popper on top of the next page.
  const dismissableTooltip = useDismissableTooltip()
  const copyOnPress = useCopyOnPress(showPlaceholder ? undefined : copyValue)
  // On touch devices, the copy tooltip only confirms a long press copy.
  const showCopyTooltip =
    copyOnPress.enabled && (copyOnPress.canHover || copyOnPress.copied)
  const tooltipProps = showCopyTooltip
    ? copyOnPress.tooltipProps
    : dismissableTooltip.tooltipProps
  const anchorProps = {
    ...dismissableTooltip.anchorProps,
    ...copyOnPress.anchorProps,
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (!showCopyTooltip) dismissableTooltip.anchorProps.onPointerDown()
      copyOnPress.anchorProps.onPointerDown?.(event)
    },
  }
  const title = !showCopyTooltip ? (
    tooltipTitle
  ) : copyOnPress.copied ? (
    'Copied!'
  ) : tooltipTitle ? (
    <>
      {tooltipTitle}
      <Box component='span' sx={{display: 'block', opacity: 0.7}}>
        Click to copy
      </Box>
    </>
  ) : (
    'Click to copy'
  )

  const typographyElement = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        gap: 1,
        alignItems: multiline ? 'flex-start' : 'center',
        minWidth: 0,
        width: '100%',
        ...sx,
      }}
    >
      {startAdornment && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'nowrap',
            alignItems: 'center',
          }}
        >
          {startAdornment}
        </Box>
      )}
      <Tooltip title={title} {...tooltipProps}>
        <Typography
          ref={typographyRef}
          noWrap={!multiline}
          {...typographyProps}
          {...anchorProps}
          sx={{
            ...(showPlaceholder && {color: 'text.disabled'}),
            ...(endAdornmentPlacement === 'edge'
              ? {flex: 1}
              : {flexGrow: 0, flexShrink: 1, maxWidth: '100%'}),
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            ...(multiline && {
              display: '-webkit-box',
              WebkitLineClamp: lines,
              WebkitBoxOrient: 'vertical',
              whiteSpace: 'normal',
              wordBreak: 'break-word',
            }),
            ...(!multiline &&
              ellipsis === 'left' && {
                direction: 'rtl',
                textAlign: 'left',
                '&::before': {
                  content: '"‎"',
                },
              }),
            ...(typographyProps?.type === 'password' && {
              WebkitTextSecurity: 'disc',
            }),
            ...copyOnPress.sx,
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
