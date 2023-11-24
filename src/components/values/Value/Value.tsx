import {Box, Divider, Input} from '@mui/material'
import {useTheme} from '@mui/material/styles'
import React, {
  ChangeEvent,
  PropsWithChildren,
  createContext,
  useContext,
  useState,
} from 'react'

import {SxProps} from '../../../utils/types'
import {useFieldContext} from '../Field/Field'
import TextValue from '../TextValue/TextValue'

interface ValueContextProps {
  value?: string | number
}

const ValueContext = createContext<ValueContextProps | undefined>(undefined)

interface ValueProps {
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
  /**
   * Show error
   */
  error?: boolean
  /**
   * Set field as editable
   */
  onChange?: (value?: string, index?: number | number[]) => void
}

/**
 * A control designed to display values in various ways, such as plain text, numbers, date-time, or monospace IDs.
 * It allows you to customize the display of a value based on your specific requirements and add additional actions
 * to it. It can be configured to display its content differently based on its children.
 */
const Value = function Value(props: PropsWithChildren<ValueProps> & SxProps) {
  const {value, error, children, action, sx} = props
  const [editMode, setEditMode] = useState(false)
  const {editable, onChange, fullWidth} = useFieldContext() || props
  const theme = useTheme()

  const defaultSx: React.CSSProperties = {
    width: '100%',
    maxHeight: theme.typography.h4.lineHeight,
    height: theme.typography.h4.lineHeight,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  }
  const childrenElements = React.Children.toArray(children)

  return (
    <ValueContext.Provider value={{value}}>
      <Box height={'initial'} width={'inherit'}>
        <Box sx={sx ? {...defaultSx, ...sx} : defaultSx}>
          <Box
            tabIndex={editable ? 0 : undefined}
            onFocus={
              editable
                ? () => {
                    setEditMode(true)
                  }
                : undefined
            }
            onBlur={
              editable
                ? () => {
                    setEditMode(false)
                  }
                : undefined
            }
            sx={{
              padding: 0,
              flex: fullWidth ? '1 1 auto' : undefined,
              minWidth: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              display: 'flex',
            }}
          >
            {!editMode ? (
              children ? (
                childrenElements[0]
              ) : (
                <TextValue ellipsis={'right'} />
              )
            ) : (
              <Input
                value={value}
                onBlur={() => {
                  setEditMode(false)
                }}
                autoFocus
                onChange={
                  onChange
                    ? (event: ChangeEvent<HTMLInputElement>) =>
                        onChange(event.target.value)
                    : undefined
                }
                inputProps={{style: {padding: 0}}}
                error={error}
                fullWidth
                disableUnderline
              />
            )}
          </Box>
          {childrenElements?.[1] && childrenElements.slice(1)}
          {!!action && action}
        </Box>
        {editable && (
          <Divider
            color={error ? 'red' : editMode ? 'secondary' : undefined}
            sx={{borderBottomWidth: editMode ? 2 : undefined}}
          />
        )}
      </Box>
    </ValueContext.Provider>
  )
}

const useValueContext = () => {
  const context = useContext(ValueContext)
  if (context === undefined) {
    throw new Error('useValueContext should be used within a Value component.')
  }
  return context
}

export {useValueContext}
export default Value
