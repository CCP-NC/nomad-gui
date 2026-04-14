import {Box, useTheme} from '@mui/material'
import React from 'react'

import SplitChip from './SplitChip'

export type StatusProps = {
  firstLabel: string
  secondLabel: string
  firstIcon: React.ReactElement
  secondIcon: React.ReactElement
  firstColor?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning'
  secondColor?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning'
  variant?: 'default' | 'icon'
}

const getColors = (isDark: boolean) => ({
  border: isDark ? '#828588' : '#e2e8f0',
  colors: {
    primary: isDark
      ? {bg: '#355f8b', textColor: '#ccfeff'}
      : {bg: '#eff6ff', textColor: '#1447e6'},
    secondary: isDark
      ? {bg: '#37674c', textColor: '#c4ffe0'}
      : {bg: '#ecfdf5', textColor: '#007a55'},
    warning: isDark
      ? {bg: '#88522f', textColor: '#ffe5c4'}
      : {bg: '#fffbeb', textColor: '#bb4d0e'},
    default: isDark
      ? {bg: '#454b4e', textColor: '#eeeeee'}
      : {bg: '#f8fafc', textColor: '#314158'},
    info: isDark
      ? {bg: '#0c4a6e', textColor: '#bae6fd'}
      : {bg: '#e0f2fe', textColor: '#075985'},
    success: isDark
      ? {bg: '#14532d', textColor: '#bbf7d0'}
      : {bg: '#dcfce7', textColor: '#166534'},
    error: isDark
      ? {bg: '#7f1d1d', textColor: '#fecaca'}
      : {bg: '#fef2f2', textColor: '#991b1b'},
  },
})

export default function Status({
  firstLabel,
  secondLabel,
  firstIcon,
  secondIcon,
  firstColor = 'default',
  secondColor = 'default',
  variant = 'default',
}: StatusProps) {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const chipPalette = getColors(isDark)

  const getColor = (colorType?: StatusProps['firstColor']) => {
    if (!colorType) return {}
    const colors = chipPalette.colors[colorType] || chipPalette.colors.default
    return {
      backgroundColor: `${colors.bg}`,
      color: `${colors.textColor}`,
      '& .MuiSvgIcon-root': {
        color: `${colors.textColor}`,
      },
    }
  }

  const wrapperSx = {
    display: 'inline-flex',
    '& > .MuiBox-root': {
      border: `1px solid ${chipPalette.border}`,
    },
    '& .MuiChip-root:first-child': getColor(firstColor),
    '& .MuiDivider-root': {
      backgroundColor: `${chipPalette.border}`,
    },
    '& .MuiChip-root:last-child': getColor(secondColor),
  }

  return (
    <Box sx={wrapperSx}>
      {variant === 'icon' ? (
        <SplitChip
          firstIcon={firstIcon}
          secondIcon={secondIcon}
          firstColor={firstColor}
          secondColor={secondColor}
        />
      ) : (
        <SplitChip
          firstLabel={firstLabel}
          secondLabel={secondLabel}
          firstIcon={firstIcon}
          secondIcon={secondIcon}
          firstColor={firstColor}
          secondColor={secondColor}
        />
      )}
    </Box>
  )
}
