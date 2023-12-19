import {Box} from '@mui/material'
import {useTheme} from '@mui/material/styles'
import React, {PropsWithChildren} from 'react'

import {SxProps} from '../../../utils/types'
import useField from '../Field/useField'
import Text from '../Formats/Text/Text'
import {ValueType} from '../utils'
import {valueContext} from './useValue'

export type ValueProps = {
  /**
   * The raw value of the component
   */
  value?: ValueType
  /**
   * The value content will fill all available horizontal space.
   */
  fullWidth?: boolean
  /**
   * A control could be customized with an additional Icon Button.
   */
  action?: React.ReactNode
  /**
   * Show error
   */
  error?: boolean
}

/**
 * A control designed to display values in various ways, such as plain text, numbers, date-time, or monospace IDs.
 * It allows you to customize the display of a value based on your specific requirements and add additional actions
 * to it. It can be configured to display its content differently based on its children.
 */
const Value = function Value(props: PropsWithChildren<ValueProps> & SxProps) {
  const {children, action, sx} = props
  const {value, fullWidth} = {...useField(), ...props}
  const theme = useTheme()

  const childrenElements = React.Children.toArray(children)

  return (
    <valueContext.Provider value={{value}}>
      <Box
        sx={{
          width: fullWidth ? '100%' : undefined,
          maxHeight: theme.typography.h4.lineHeight,
          height: theme.typography.h4.lineHeight,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          ...sx,
        }}
      >
        <Box
          sx={{
            padding: 0,
            flexGrow: fullWidth ? 1 : undefined,
            minWidth: 0,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            display: 'flex',
          }}
        >
          {children ? childrenElements[0] : <Text ellipsis={'right'} />}
        </Box>
        {childrenElements?.[1] && childrenElements.slice(1)}
        {!!action && action}
      </Box>
    </valueContext.Provider>
  )
}

export default Value
