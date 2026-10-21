import {
  Box,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import {ReactNode, useEffect, useRef, useState} from 'react'

import {ChevronLeftIcon, ChevronRightIcon} from '../misc/icons'
import useCopyOnPress from '../values/utils/useCopyOnPress'

const panelTitleSx = {
  color: 'text.secondary',
  fontSize: '0.875rem',
  fontWeight: 700,
  letterSpacing: '0.02857em',
  lineHeight: 1.25,
  textTransform: 'uppercase',
} as const

export function AtAGlanceSectionHeader({
  action,
  title,
}: {
  action?: ReactNode
  title: string
}) {
  return (
    <Box sx={{alignItems: 'center', display: 'flex', gap: 1}}>
      <Typography sx={{...panelTitleSx, flex: 1}} variant='body2'>
        {title}
      </Typography>
      {action}
    </Box>
  )
}

const detailValueSx = {overflowWrap: 'anywhere', textAlign: 'right'} as const

function CopyableDetailValue({
  label,
  value,
}: {
  label: string
  value: string | number
}) {
  const copyOnPress = useCopyOnPress(String(value), {nativeButton: true})

  // On touch devices, the hook only opens the tooltip to confirm a copy.
  return (
    <Tooltip
      title={copyOnPress.copied ? 'Copied!' : 'Click to copy'}
      {...copyOnPress.tooltipProps}
    >
      <Box
        component='button'
        type='button'
        aria-label={`Copy ${label}`}
        {...copyOnPress.anchorProps}
        sx={{
          ...detailValueSx,
          ...copyOnPress.sx,
          border: 0,
          padding: 0,
          background: 'transparent',
          color: 'inherit',
          font: 'inherit',
          textAlign: 'right',
          cursor: 'pointer',
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: '3px',
          },
        }}
      >
        {value}
      </Box>
    </Tooltip>
  )
}

function DetailValue({
  label,
  value,
  copyable,
}: {
  label: string
  value: string | number
  copyable: boolean
}) {
  // Callers render missing values as '—', which is not worth copying.
  return copyable && value !== '—' ? (
    <CopyableDetailValue label={label} value={value} />
  ) : (
    <Typography sx={detailValueSx} variant='body2'>
      {value}
    </Typography>
  )
}

export function AtAGlanceDetailRow({
  label,
  value,
  copyable = false,
}: {
  label: string
  /** A list of values is stacked, one per line. */
  value: string | number | (string | number)[]
  /** Copies the value, or each listed value, on click, keyboard activation, or long press. */
  copyable?: boolean
}) {
  return (
    <Box sx={{display: 'flex', justifyContent: 'space-between', gap: 2}}>
      <Typography color='text.secondary' variant='body2'>
        {label}
      </Typography>
      {Array.isArray(value) ? (
        <Stack alignItems='flex-end' spacing={0.25}>
          {value.map((item, index) => (
            <DetailValue
              key={index}
              copyable={copyable}
              label={label}
              value={item}
            />
          ))}
        </Stack>
      ) : (
        <DetailValue copyable={copyable} label={label} value={value} />
      )}
    </Box>
  )
}

export default function AtAGlancePanel({children}: {children: ReactNode}) {
  const [collapsed, setCollapsed] = useState(false)
  const toggleButtonRef = useRef<HTMLButtonElement>(null)
  const shouldRestoreToggleFocus = useRef(false)

  useEffect(() => {
    if (!shouldRestoreToggleFocus.current) return
    shouldRestoreToggleFocus.current = false
    toggleButtonRef.current?.focus()
  }, [collapsed])

  if (collapsed) {
    return (
      <Box component='aside' sx={{flexShrink: 0}}>
        <Tooltip title='Expand details' placement='left'>
          <IconButton
            ref={toggleButtonRef}
            aria-label='Expand details'
            tabIndex={0}
            onClick={() => {
              shouldRestoreToggleFocus.current = true
              setCollapsed(false)
            }}
            size='small'
          >
            <ChevronLeftIcon />
          </IconButton>
        </Tooltip>
      </Box>
    )
  }

  return (
    <Box component='aside' sx={{flexShrink: 0, width: {xs: '100%', lg: 300}}}>
      <Box sx={{alignItems: 'center', display: 'flex', p: 2, pt: 1}}>
        <Typography sx={{...panelTitleSx, flex: 1}} variant='body2'>
          At a glance
        </Typography>
        <Tooltip title='Collapse details'>
          <IconButton
            ref={toggleButtonRef}
            aria-label='Collapse details'
            tabIndex={0}
            onClick={() => {
              shouldRestoreToggleFocus.current = true
              setCollapsed(true)
            }}
            size='small'
          >
            <ChevronRightIcon />
          </IconButton>
        </Tooltip>
      </Box>
      <Divider />
      <Stack spacing={2} sx={{p: 2}}>
        {children}
      </Stack>
    </Box>
  )
}
