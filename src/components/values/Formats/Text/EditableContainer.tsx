import React from 'react'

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
  const {children, input} = props
  const {editable} = useField()

  if (editable) {
    return input
  }
  return children
}

export default EditableContainer
