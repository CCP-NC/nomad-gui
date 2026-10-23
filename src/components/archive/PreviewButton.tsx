import {
  Checkbox,
  FormControlLabel,
  FormGroup,
  ListItemText,
  MenuItem,
} from '@mui/material'
import {useCallback} from 'react'

import {useSearchState} from '../routing/useSearch'

type PreviewSearch = {
  preview?: boolean
}

export function usePreviewToggle() {
  const [search, setSearch] = useSearchState<PreviewSearch>()

  const togglePreview = useCallback(() => {
    setSearch((prev) => ({
      ...prev,
      preview: prev.preview ? undefined : true,
    }))
  }, [setSearch])

  return {preview: !!search.preview, togglePreview}
}

export default function PreviewButton() {
  const {preview, togglePreview} = usePreviewToggle()

  return (
    <FormGroup key='preview'>
      <FormControlLabel
        control={<Checkbox checked={preview} onChange={togglePreview} />}
        label='Preview'
      />
    </FormGroup>
  )
}

/** The preview toggle as an item for an overflow menu. */
export function PreviewMenuItem() {
  const {preview, togglePreview} = usePreviewToggle()

  return (
    <MenuItem onClick={togglePreview}>
      <Checkbox
        size='small'
        checked={preview}
        readOnly
        tabIndex={-1}
        sx={{p: 0, mr: 1, pointerEvents: 'none'}}
      />
      <ListItemText>Preview</ListItemText>
    </MenuItem>
  )
}
