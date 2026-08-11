import {TypographyProps} from '@mui/material'

import {SxProps} from '../../utils/types'
import TextActionButton from './TextActionButton'

export type ShowMoreButtonProps = {
  /**
   * Whether the content the button controls is currently expanded.
   */
  expanded: boolean
  /**
   * Called with the new expanded state when the button is clicked.
   */
  onToggle: (expanded: boolean) => void
  /**
   * Label shown while collapsed. Defaults to `Show more`.
   */
  label?: string
  /**
   * Label shown while expanded. Defaults to `Show less`.
   */
  expandedLabel?: string
  /**
   * Colour of the label. Defaults to `primary`, i.e. the blue accent colour.
   */
  color?: TypographyProps['color']
} & SxProps

/**
 * The shared "Show more" / "Show less" toggle. Use it wherever content is
 * clipped and can be revealed inline. The component is controlled: the caller
 * owns `expanded` and updates it from `onToggle`.
 */
export default function ShowMoreButton({
  expanded,
  onToggle,
  label = 'Show more',
  expandedLabel = 'Show less',
  color,
  sx,
}: ShowMoreButtonProps) {
  const handleClick = () => onToggle(!expanded)

  return (
    <TextActionButton color={color} onClick={handleClick} sx={sx}>
      {expanded ? expandedLabel : label}
    </TextActionButton>
  )
}
