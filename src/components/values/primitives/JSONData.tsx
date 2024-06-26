import {Box, IconButton, TextField} from '@mui/material'
import {useCallback} from 'react'

import useLocalState from '../../../hooks/useLocalState'
import {JSONValue} from '../../../utils/types'
import JsonViewer from '../../fileviewer/JsonViewer'
import {Dev} from '../../icons'
import useProps from '../utils/useProps'
import PrimitiveProps from './PrimitiveProps'

export type JSONDataProps = PrimitiveProps<JSONValue | undefined>

export default function JSONData({...props}: JSONDataProps) {
  const {
    editable: controlledEditable,
    error,
    onError,
    onChange,
    placeholder,
    value,
    fullWidth,
    onBlur,
    onFocus,
  } = useProps<JSONDataProps>(props)
  const toInputString = useCallback((data: JSONValue | undefined) => {
    if (data === undefined) {
      return ''
    }
    return JSON.stringify(data, null, 2)
  }, [])
  const [inputValue, setInputValue, inputValueRef] = useLocalState(value, {
    transform: toInputString,
  })
  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setInputValue(event.target.value)
    },
    [setInputValue],
  )
  const [editable, setEditable] = useLocalState(controlledEditable)

  const validate = useCallback(
    (inputValue: string) => {
      try {
        const changedValue = JSON.parse(inputValue)
        onChange?.(changedValue)
        onError?.(undefined)
        setInputValue(toInputString(changedValue))
      } catch (error) {
        if (error instanceof Error) {
          onError?.(error.message)
        } else {
          onError?.(error?.toString() || 'Invalid JSON')
        }
      }
    },
    [onError, onChange, setInputValue, toInputString],
  )

  const handleBlur = useCallback(() => {
    validate(inputValueRef.current)
    onBlur?.()
  }, [onBlur, validate, inputValueRef])

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter' && event.shiftKey === true) {
        event.stopPropagation()
        event.preventDefault()
        validate(inputValueRef.current)
      }
    },
    [validate, inputValueRef],
  )

  const handleClickEditable = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation()
      setEditable((value) => !value)
    },
    [setEditable],
  )

  let element
  if (editable) {
    element = (
      <TextField
        sx={{
          width: '100%',
          display: 'flex',
          flexDirection: 'row',
          '& .MuiInputBase-root': {
            flexGrow: 1,
          },
        }}
        margin='dense'
        hiddenLabel
        multiline
        variant='filled'
        error={error}
        fullWidth={fullWidth}
        value={inputValue}
        placeholder={placeholder}
        onBlur={handleBlur}
        onFocus={onFocus}
        onKeyDown={handleKeyDown}
        onChange={handleInputChange}
        inputProps={{
          style: {
            width: '100%',
            fontFamily: 'monospace',
            textWrap: 'nowrap',
            whiteSpace: 'pre',
            overflow: 'auto',
          },
        }}
      />
    )
  } else {
    element = (
      <Box
        sx={{
          width: fullWidth ? '100%' : undefined,
          marginY: 1,
          overflow: 'auto',
        }}
      >
        <JsonViewer value={value} />
      </Box>
    )
  }
  return (
    <Box sx={{position: 'relative', width: '100%'}}>
      {element}
      <IconButton
        sx={{position: 'absolute', top: 16, right: 8}}
        size='small'
        onClick={handleClickEditable}
      >
        <Dev />
      </IconButton>
    </Box>
  )
}
