import React from 'react'

import {SxProps} from '../../../utils/types'
import Ellipsis from '../Ellipsis/Ellipsis'
import {useValueContext} from '../Value/Value'

interface TextValueProps {
  /**
   * To enable text truncation on left or right
   */
  ellipsis?: 'left' | 'right'
  /**
   * monospace font
   */
  monospace?: boolean
}

/**
 * A component to display text which optionally could be used as link
 */
const TextValue = function TextValue(props: TextValueProps & SxProps) {
  const {ellipsis, monospace, sx} = props
  const {value} = useValueContext()

  const defaultSx: React.CSSProperties = {
    alignItems: 'center',
    width: 'fit-content',
    maxWidth: 'inherit',
  }

  return (
    <Ellipsis
      monospace={monospace}
      ellipsis={ellipsis || 'right'}
      sx={sx ? {...defaultSx, ...sx} : defaultSx}
    >
      {value}
    </Ellipsis>
  )
}

export default TextValue
