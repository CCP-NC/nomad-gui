import {IconButton} from '@mui/material'
import {useCallback, useEffect} from 'react'

import useLocalState from '../../../hooks/useLocalState'
import entryRoute from '../../../pages/entry/entryRoute'
import {assert} from '../../../utils/utils'
import {Edit, Open} from '../../icons'
import {SelectDialogButton} from '../../navigation/Select'
import Link from '../../routing/Link'
import useRoute from '../../routing/useRoute'
import useRouteData from '../../routing/useRouteData'
import useProps from '../utils/useProps'
import PrimitiveProps from './PrimitiveProps'
import Text, {DynamicTextProps} from './Text'

export type FileReferenceProps = PrimitiveProps<string | undefined>

export type DynamicFileReferenceProps = DynamicTextProps

/**
 * A primitive for displaying and editing URLs that are displayed as links.
 */
export default function FileReference(props: FileReferenceProps) {
  const {value, onChange, onError, actions, ...textProps} = useProps(props)
  const {navigate} = useRoute()
  const {error} = textProps
  const [textValue, setTextValue] = useLocalState(value)
  const {upload_id, mainfile_path} = useRouteData(entryRoute)
  const {relativePath} = useRoute()

  const initialPath = `/uploads/${upload_id}/files${mainfile_path?.replace(
    /\/[^/]+$/,
    '',
  )}`

  useEffect(() => {
    // TODO validate value
  }, [])

  const validate = useCallback(
    (textValue: string | undefined) => {
      if (!textValue) {
        onChange?.(undefined)
      } else {
        // TODO validate value
        onChange?.(textValue)
      }
    },
    [onChange],
  )

  const handleChange = useCallback(
    (textValue: string | undefined) => {
      setTextValue(textValue || '')
      validate(textValue)
    },
    [validate, setTextValue],
  )

  const handleOpen = useCallback(() => {
    assert(value !== undefined, 'Open should only be possible with value.')
    navigate({path: value})
  }, [value, navigate])

  const handleSelect = useCallback(
    (selectedPath: string) => {
      selectedPath = relativePath(selectedPath, initialPath)
      setTextValue(selectedPath)
      onChange?.(selectedPath)
    },
    [setTextValue, onChange, relativePath, initialPath],
  )

  return (
    <Text
      value={textValue}
      onChange={handleChange}
      {...textProps}
      inputProps={{
        endAdornment: (
          <>
            {actions}
            <IconButton
              size='small'
              onClick={handleOpen}
              disabled={error || !value}
              title='Open'
            >
              <Open />
            </IconButton>
            <SelectDialogButton
              entity='file'
              initialPath={initialPath}
              component={IconButton}
              title='Select file'
              description='Select the file that you want to reference.'
              selectButtonLabel='Select file'
              onSelect={handleSelect}
              size='small'
            >
              <Edit />
            </SelectDialogButton>
          </>
        ),
      }}
      displayStringProps={
        error && value !== undefined
          ? undefined
          : {
              component: Link,
              to: value,
            }
      }
    />
  )
}
