import React, {useMemo} from 'react'

import {SxProps} from '../../../utils/types'
import Ellipsis from '../Ellipsis/Ellipsis'
import {useValueContext} from '../Value/Value'

interface IdValueProps {
  abbreviated?: number
}

/**
 * A component to display IDs by using the monospace font
 */
const IdValue = function IdValue(props: IdValueProps & SxProps) {
  const {abbreviated, sx} = props
  const {value} = useValueContext()

  const formattedValue = useMemo(() => {
    const id = value
      ? typeof value == 'number'
        ? value.toString()
        : value
      : ''
    return abbreviated ? id.slice(0, abbreviated) : id
  }, [value, abbreviated])

  return (
    <Ellipsis
      monospace
      tooltip={value != formattedValue ? (value as string) : undefined}
      sx={sx}
    >
      {formattedValue}
    </Ellipsis>
  )
}

export default IdValue
