import {
  Box,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import {ReactNode, useState} from 'react'

import {ChevronLeftIcon, ChevronRightIcon} from '../misc/icons'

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

export function AtAGlanceDetailRow({
  label,
  value,
}: {
  label: string
  value: string | number
}) {
  return (
    <Box sx={{display: 'flex', justifyContent: 'space-between', gap: 2}}>
      <Typography color='text.secondary' variant='body2'>
        {label}
      </Typography>
      <Typography
        sx={{overflowWrap: 'anywhere', textAlign: 'right'}}
        variant='body2'
      >
        {value}
      </Typography>
    </Box>
  )
}

export default function AtAGlancePanel({children}: {children: ReactNode}) {
  const [collapsed, setCollapsed] = useState(false)

  if (collapsed) {
    return (
      <Box component='aside' sx={{flexShrink: 0}}>
        <Tooltip title='Expand details' placement='left'>
          <IconButton
            aria-label='Expand details'
            onClick={() => setCollapsed(false)}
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
            aria-label='Collapse details'
            onClick={() => setCollapsed(true)}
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
