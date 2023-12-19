import {Input} from '@mui/material'
import React, {ChangeEvent, useCallback, useState} from 'react'

import {SxProps} from '../../../../utils/types'
import Ellipsis from '../../Ellipsis/Ellipsis'
import useField from '../../Field/useField'
import useValue from '../../Value/useValue'
import EditableContainer from './EditableContainer'

type TextValueProps = {
  /**
   * To enable text truncation on left or right
   */
  ellipsis?: 'left' | 'right'
  /**
   * monospace font
   */
  monospace?: boolean
}

/**
 * A component to display text which optionally could be used as link
 */
const Text = function Text(props: TextValueProps & SxProps) {
  const {ellipsis, monospace, sx} = props
  const {value} = useValue()
  const {onChange} = useField()
  const [error] = useState('')

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (onChange) {
        onChange(event.target.value)
      }
    },
    [onChange],
  )

  return (
    <EditableContainer
      input={
        <Input
          value={value}
          autoFocus
          onChange={handleChange}
          inputProps={{style: {padding: 0}}}
          error={!!error}
          fullWidth
        />
      }
      error={!!error}
    >
      <Ellipsis
        monospace={monospace}
        ellipsis={ellipsis || 'right'}
        sx={{
          alignItems: 'center',
          width: 'fit-content',
          maxWidth: 'inherit',
          ...sx,
        }}
      >
        {value}
      </Ellipsis>
    </EditableContainer>
  )
}

export default Text
