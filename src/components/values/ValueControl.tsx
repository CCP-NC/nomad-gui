import {Box} from '@mui/material'
import {useTheme} from '@mui/material/styles'
import React, {PropsWithChildren, createContext, useContext} from 'react'

import {SxProps} from '../../utils/types'
import TextValue from './TextValue'

interface ValueControlContextType {
  value?: string | number
}

const ValueControlContext = createContext<ValueControlContextType | undefined>(
  undefined,
)

interface ValueControlProps {
  /**
   * The raw value of the component
   */
  value?: string | number
  /**
   * The value content will fill all available horizontal space.
   */
  fullWidth?: boolean
  /**
   * A control could be customized with an additional Icon Button.
   */
  action?: React.ReactNode
}

/**
 * A control designed to display values in various ways, such as plain text, numbers, date-time, or monospace IDs.
 * It allows you to customize the display of a value based on your specific requirements and add additional actions
 * to it. It can be configured to display its content differently based on its children.
 */
const ValueControl: React.FC<
  PropsWithChildren<ValueControlProps> & SxProps
> = ({value, fullWidth, children, action, sx}) => {
  const theme = useTheme()

  const defaultSx: React.CSSProperties = {
    width: fullWidth ? '100%' : undefined,
    maxHeight: theme.typography.h4.lineHeight,
    height: theme.typography.h4.lineHeight,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  }
  const childrenElements = React.Children.toArray(children)

  return (
    <ValueControlContext.Provider value={{value}}>
      <Box sx={sx ? {...defaultSx, ...sx} : defaultSx}>
        <Box
          sx={{
            flexGrow: fullWidth ? 1 : undefined,
            width: 'inherit',
            display: 'flex',
          }}
        >
          {children ? childrenElements[0] : <TextValue ellipsis={'right'} />}
        </Box>
        {childrenElements?.[1] && childrenElements.slice(1)}
        {!!action && action}
      </Box>
    </ValueControlContext.Provider>
  )
}

const useValueControlContext = () => {
  const context = useContext(ValueControlContext)
  if (context === undefined) {
    throw new Error(
      'useValueControlContext should be used within a ValueControl component.',
    )
  }
  return context
}

export {useValueControlContext}
export default ValueControl
