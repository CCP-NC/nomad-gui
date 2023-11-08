import React from 'react'

import {SxProps} from '../../utils/types'
import Ellipsis from './Ellipsis'
import {useValueControlContext} from './ValueControl'

interface TextValueProps {
  /**
   * To enable text truncation on left or right
   */
  ellipsis?: 'left' | 'right'
  /**
   * monospace font
   */
  monospace?: boolean
  /**
   * The component responsible for navigation
   */
  component?: React.ElementType
  /**
   * The path passed to the navigation component
   */
  to?: string
}

/**
 * A component to display text which optionally could be used as link
 */
const TextValue: React.FC<TextValueProps & SxProps> = ({
  ellipsis,
  monospace,
  sx,
}) => {
  const {value} = useValueControlContext()

  const defaultSx: React.CSSProperties = {
    alignItems: 'center',
    width: '100%',
  }

  return (
    <Ellipsis
      monospace={monospace}
      ellipsis={ellipsis}
      sx={sx ? {...defaultSx, ...sx} : defaultSx}
    >
      {value}
    </Ellipsis>
  )
}

TextValue.defaultProps = {
  ellipsis: 'right',
}

export default TextValue
