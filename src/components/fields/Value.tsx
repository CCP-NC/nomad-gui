import {Box} from '@mui/material'
import React from 'react'

import {FormatProps} from './formats/format'
import useProps, {propsContext} from './utils/useProps'

export type ValueProps = FormatProps

const validChildren = ['Numeral', 'Text', 'Id', 'Link', 'DateTime']

export default function Value(props: ValueProps) {
  const {children, sx, fullWidth, ...propsContextValue} =
    useProps<ValueProps>(props)

  const childrenArray = React.Children.toArray(children)
  const firstChild = childrenArray[0] as React.ReactElement
  // @ts-expect-error: displayName does exist on the valid children
  if (!validChildren.includes(firstChild.type?.displayName)) {
    throw new Error(
      `Value component only accepts the formats ${validChildren}.`,
    )
  }

  return (
    <propsContext.Provider value={propsContextValue}>
      <Box
        sx={{
          width: fullWidth ? '100%' : undefined,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          '& .Format-root': {
            flexGrow: fullWidth ? 1 : undefined,
          },
          ...sx,
        }}
      >
        {children}
      </Box>
    </propsContext.Provider>
  )
}
