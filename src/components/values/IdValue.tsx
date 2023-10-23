import React from 'react'
import TextValue from './TextValue'
import {SxProps} from '../../utils/types'

interface IdValueProps {}

/**
 * A component to display IDs by using the monospace font
 */
const IdValue: React.FC<IdValueProps & SxProps> = ({sx}) => {
  const defaultSx: React.CSSProperties = {
    fontFamily: 'monospace',
  }

  return <TextValue sx={sx ? {...defaultSx, ...sx} : defaultSx} />
}

export default IdValue
