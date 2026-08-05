import {Button, ButtonGroup, Theme} from '@mui/material'
import {ReactNode, useCallback} from 'react'

import {SxProps} from '../../utils/types'
import {useLocalStorage} from '../localStorage/useLocalStorage'
import {ThemeAutoIcon, ThemeDarkIcon, ThemeLightIcon} from '../misc/icons'

/**
 * The color mode the user has picked. `system` means no explicit choice: the
 * theme then follows the `prefers-color-scheme` media query, see `Theme`.
 */
export type ColorMode = 'light' | 'dark' | 'system'

/**
 * Styling for a button group that acts as an option selector: the active
 * option, marked with `aria-pressed`, uses the primary status colors, the
 * remaining ones the default status colors.
 */
function optionGroupSx(theme: Theme) {
  return {
    '& .MuiButtonBase-root': {
      borderColor: theme.status.default.border,
      color: theme.status.default.text,
      backgroundColor: theme.status.default.background,
      '&:hover': {
        borderColor: theme.status.primary.border,
        backgroundColor: theme.palette.background.highlight,
      },
    },
    '& .MuiButtonBase-root[aria-pressed="true"]': {
      color: theme.status.primary.text,
      backgroundColor: theme.status.primary.background,
      '&:hover': {
        backgroundColor: theme.status.primary.background,
      },
    },
  }
}

const options: {mode: ColorMode; label: string; icon: ReactNode}[] = [
  {mode: 'dark', label: 'Dark', icon: <ThemeDarkIcon />},
  {mode: 'system', label: 'Auto', icon: <ThemeAutoIcon />},
  {mode: 'light', label: 'Light', icon: <ThemeLightIcon />},
]

export type ThemeSelectorProps = {
  size?: 'small' | 'medium' | 'large'
} & SxProps

/**
 * Lets the user choose the color mode. The choice is stored browser-wide, so
 * it applies to signed out users as well and is shared by every instance of
 * this component.
 */
export function ThemeSelector({size, sx = {}}: ThemeSelectorProps) {
  const [storedMode, setStoredMode, resetStoredMode] =
    useLocalStorage<string>('appearance.theme')
  // Anything else in storage, including a missing value, means "follow the
  // system setting".
  const mode: ColorMode =
    storedMode === 'light' || storedMode === 'dark' ? storedMode : 'system'

  const handleClick = useCallback(
    (value: ColorMode) => {
      if (value === 'system') {
        resetStoredMode()
      } else {
        setStoredMode(value)
      }
    },
    [resetStoredMode, setStoredMode],
  )

  return (
    <ButtonGroup
      variant='outlined'
      size={size}
      aria-label='Theme'
      sx={[optionGroupSx, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {options.map((option) => (
        <Button
          key={option.mode}
          startIcon={option.icon}
          aria-pressed={mode === option.mode}
          onClick={() => handleClick(option.mode)}
        >
          {option.label}
        </Button>
      ))}
    </ButtonGroup>
  )
}

export default ThemeSelector
