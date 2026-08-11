import {ButtonBase, Typography, TypographyProps} from '@mui/material'
import {PropsWithChildren} from 'react'

import {SxProps} from '../../utils/types'

export type TextActionButtonProps = PropsWithChildren<{
  /**
   * Called when the button is clicked.
   */
  onClick?: () => void
  /**
   * Colour of the label. Defaults to `primary`, i.e. the blue accent colour.
   */
  color?: TypographyProps['color']
  /**
   * Whether the button is disabled.
   */
  disabled?: boolean
  /**
   * Accessible label, for cases where the visible text is not descriptive
   * enough on its own.
   */
  'aria-label'?: string
}> &
  SxProps

/**
 * A low-emphasis inline text action, e.g. "Clear all". Renders as a real button
 * so that it stays reachable by keyboard, but reads as a piece of coloured
 * caption text rather than as a filled or outlined button.
 */
export default function TextActionButton({
  children,
  onClick,
  color = 'primary',
  disabled = false,
  'aria-label': ariaLabel,
  sx,
}: TextActionButtonProps) {
  return (
    <ButtonBase
      aria-label={ariaLabel}
      disabled={disabled}
      disableRipple
      onClick={onClick}
      sx={{
        borderRadius: 1,
        // Underlining the root rather than the label, so that the whole hit
        // area is covered even when the label is padded.
        '&:hover': {textDecoration: 'underline'},
        '&:focus-visible': {
          outline: '2px solid',
          outlineColor: 'primary.main',
          outlineOffset: 2,
        },
        ...sx,
      }}
    >
      <Typography color={color} variant='caption'>
        {children}
      </Typography>
    </ButtonBase>
  )
}
