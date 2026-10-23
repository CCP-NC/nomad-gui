import {
  Box,
  Divider as MUIDivider,
  CardHeader as MUIHeader,
  Typography,
  TypographyProps,
} from '@mui/material'
import {SxProps, Theme} from '@mui/material/styles'
import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react'

export type CardHeaderProps = {
  title: React.ReactNode
  depth?: number
  actions?: React.ReactNode
  leading?: React.ReactNode
  disableDivider?: boolean
  sx?: SxProps<Theme>
}

export const CardHeader = ({
  title,
  depth = 0,
  disableDivider,
  actions,
  leading,
  sx,
}: CardHeaderProps) => {
  const hasLeadingAndActions = Boolean(leading && actions)
  const [isOverflowing, setIsOverflowing] = useState(false)
  const headerRef = useRef<HTMLDivElement | null>(null)
  const probeRef = useRef<HTMLDivElement | null>(null)

  const checkOverflow = useCallback(() => {
    if (!hasLeadingAndActions || !headerRef.current || !probeRef.current) {
      setIsOverflowing(false)
      return
    }
    const style = window.getComputedStyle(headerRef.current)
    const paddingLeft = parseFloat(style.paddingLeft) || 0
    const paddingRight = parseFloat(style.paddingRight) || 0
    const availableInnerWidth =
      headerRef.current.clientWidth - paddingLeft - paddingRight

    const avatarEl = headerRef.current.querySelector<HTMLElement>(
      '.MuiCardHeader-avatar',
    )
    const actionEl = headerRef.current.querySelector<HTMLElement>(
      '.MuiCardHeader-action',
    )
    const avatarWidth = avatarEl?.offsetWidth ?? 0
    const actionWidth = actionEl?.offsetWidth ?? 0
    const gap = (avatarWidth > 0 ? 8 : 0) + (actionWidth > 0 ? 8 : 0)
    const availableForTitle =
      availableInnerWidth - avatarWidth - actionWidth - gap

    const titleWidth = probeRef.current.getBoundingClientRect().width

    const overflows =
      availableInnerWidth > 0 &&
      availableForTitle > 0 &&
      titleWidth > availableForTitle

    setIsOverflowing(overflows)
  }, [hasLeadingAndActions])

  useLayoutEffect(() => {
    checkOverflow()
  }, [checkOverflow, title, actions])

  useEffect(() => {
    if (!hasLeadingAndActions || typeof ResizeObserver === 'undefined') return
    const el = headerRef.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      checkOverflow()
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasLeadingAndActions, checkOverflow])

  return (
    <>
      {hasLeadingAndActions && (
        <Box
          ref={probeRef}
          aria-hidden='true'
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            visibility: 'hidden',
            pointerEvents: 'none',
            width: 'max-content',
            whiteSpace: 'nowrap',
            zIndex: -1,
          }}
        >
          {typeof title === 'string' ? (
            <Typography
              variant={
                `h${Math.min(Math.max(depth + 3, 1), 6)}` as TypographyProps['variant']
              }
            >
              {title}
            </Typography>
          ) : (
            title
          )}
        </Box>
      )}
      <MUIHeader
        ref={headerRef}
        avatar={
          leading ? (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                flexShrink: 0,
              }}
            >
              {leading}
            </Box>
          ) : undefined
        }
        title={
          typeof title === 'string' ? (
            <Typography
              sx={{minWidth: 0, overflowWrap: 'anywhere'}}
              variant={
                `h${Math.min(Math.max(depth + 3, 1), 6)}` as TypographyProps['variant']
              }
            >
              {title}
            </Typography>
          ) : (
            <Box sx={{minWidth: 0, overflowWrap: 'anywhere'}}>{title}</Box>
          )
        }
        action={actions}
        sx={{
          // Keep top-level headers stable when edit actions appear or disappear.
          minHeight: depth === 0 ? 44 : undefined,
          py: depth === 0 ? 1 : 0,
          px: depth === 0 ? 2 : 0,
          pb: disableDivider ? 0 : 0.5,
          flexWrap: 'wrap',
          rowGap: 0.5,
          '.MuiCardHeader-avatar': {
            mr: isOverflowing ? {xs: 0, sm: 1} : 1,
            my: 0,
            alignSelf: 'center',
            order: 1,
          },
          '.MuiCardHeader-action': {
            mr: 0,
            ml: 'auto',
            maxWidth: '100%',
            alignSelf: 'center',
            order: isOverflowing ? {xs: 2, sm: 3} : 3,
          },
          '.MuiCardHeader-content': {
            minWidth: 0,
            width: isOverflowing ? {xs: '100%', sm: 'auto'} : undefined,
            flexBasis: isOverflowing
              ? {xs: '100%', sm: 200}
              : {xs: 'auto', sm: 200},
            order: isOverflowing ? {xs: 3, sm: 2} : 2,
          },
          '& .MuiButtonBase-root.Mui-focusVisible, & .MuiButtonBase-root:focus-visible':
            {
              outline: '2px solid',
              outlineColor: 'primary.main',
              outlineOffset: '2px',
            },
          ...(Array.isArray(sx) ? sx : [sx]),
        }}
      />
      {depth === 0 && !disableDivider && <MUIDivider />}
    </>
  )
}
