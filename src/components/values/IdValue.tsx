import React from 'react'

import {SxProps} from '../../utils/types'
import TextValue from './TextValue'

interface IdValueProps {}

/**
 * A component to display IDs by using the monospace font
 */
const IdValue: React.FC<IdValueProps & SxProps> = ({sx}) => {
  return <TextValue monospace sx={sx} />
}

export default IdValue
