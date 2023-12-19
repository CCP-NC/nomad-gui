import React, {useMemo} from 'react'

import {SxProps} from '../../../../utils/types'
import Ellipsis from '../../Ellipsis/Ellipsis'
import useValue from '../../Value/useValue'

type IdProps = {
  /**
   * Determines the number of characters for abbreviated Id.
   */
  abbreviated?: number
}

/**
 * A component to display IDs by using the monospace font
 */
const Id = function Id(props: IdProps & SxProps) {
  const {abbreviated, sx} = props
  const {value} = useValue()

  const formattedValue = useMemo(() => {
    const id = value
      ? typeof value == 'number'
        ? value.toString()
        : value
      : ''
    return abbreviated ? (id as string).slice(0, abbreviated) : id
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

export default Id
