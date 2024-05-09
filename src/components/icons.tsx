import Brightness4Icon from '@mui/icons-material/Brightness4'
import Brightness7Icon from '@mui/icons-material/Brightness7'
import ClearIcon from '@mui/icons-material/Clear'
import {useTheme} from '@mui/material'

export const Remove = ClearIcon

export function ToggleColorMode() {
  const theme = useTheme()
  return theme.palette.mode === 'dark' ? (
    <Brightness7Icon />
  ) : (
    <Brightness4Icon />
  )
}
