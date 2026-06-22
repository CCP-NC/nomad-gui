import {Avatar, Chip, Tooltip, useTheme} from '@mui/material'
import React from 'react'

export type SingleStatusProps = {
  label: string
  icon: React.ReactElement
  color?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning'
  variant?: 'default' | 'icon'
}

export default function SingleStatus({
  label,
  icon,
  color = 'default',
  variant = 'default',
}: SingleStatusProps) {
  const theme = useTheme()

  const chipSx = (color?: SingleStatusProps['color']) => {
    if (!color) return {}
    const colors = theme.status[color] || theme.status.default
    return {
      backgroundColor: `${colors.background}`,
      color: `${colors.text}`,
      '& .MuiSvgIcon-root': {
        color: `${colors.text}`,
      },
      borderRadius: '16px',
      border: '1px solid',
      borderColor: theme.status[color].border,
    }
  }

  const avatarSx = (color?: SingleStatusProps['color']) => {
    if (!color) return {}
    const colors = theme.status[color] || theme.status.default
    return {
      width: 24,
      height: 24,
      backgroundColor: colors.background,
      color: colors.text,
      '& .MuiSvgIcon-root': {fontSize: '18px'},
      border: '1px solid',
      borderColor: theme.status[color].border,
    }
  }

  if (variant === 'icon') {
    return (
      <Tooltip title={label}>
        <Avatar sx={avatarSx(color)}>{icon}</Avatar>
      </Tooltip>
    )
  } else {
    return (
      <Chip
        size='small'
        label={label}
        color={color}
        icon={icon}
        sx={chipSx(color)}
      />
    )
  }
}
