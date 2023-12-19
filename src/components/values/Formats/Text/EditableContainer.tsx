import {Box} from '@mui/material'
import React, {useState} from 'react'

import {SxProps} from '../../../../utils/types'
import useField from '../../Field/useField'

type TextValueProps = {
  /**
   * Customize the render of the raw value
   */
  children?: React.ReactNode
  /**
   * Show error
   */
  input?: React.ReactNode
  /**
   * Show error
   */
  error?: boolean
}

/**
 * A component to display text which optionally could be used as link
 */
const EditableContainer = function EditableContainer(
  props: TextValueProps & SxProps,
) {
  const {children, input, error, sx} = props
  const {editable} = useField()
  const [editMode, setEditMode] = useState(false)

  return (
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
        width: '100%',
        minWidth: 0,
        lineHeight: '1.4375em',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        display: 'flex',
        borderBottom: editable ? '1px solid' : undefined,
        borderBottomColor: editable ? (error ? 'red' : 'gray') : undefined,
        ...sx,
      }}
    >
      {editMode ? input : children}
    </Box>
  )
}

export default EditableContainer
