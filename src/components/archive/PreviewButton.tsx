import {Checkbox, FormControlLabel, FormGroup} from '@mui/material'
import {useCallback} from 'react'

import {useSearchState} from '../routing/useSearch'

type PreviewSearch = {
  preview?: boolean
}

export default function PreviewButton() {
  const [search, setSearch] = useSearchState<PreviewSearch>()

  const handlePreviewChange = useCallback(() => {
    setSearch((prev) => ({
      ...prev,
      preview: prev.preview ? undefined : true,
    }))
  }, [setSearch])

  return (
    <FormGroup key='preview'>
      <FormControlLabel
        control={
          <Checkbox checked={!!search.preview} onChange={handlePreviewChange} />
        }
        label='Preview'
      />
    </FormGroup>
  )
}
