import {Checkbox, FormControlLabel, FormGroup} from '@mui/material'
import {useCallback} from 'react'

import entryRoute from '../../pages/entry/entryRoute'
import useRoute from '../routing/useRoute'
import useSearch from '../routing/useSearch'

export default function PreviewButton() {
  const {navigate} = useRoute()
  const {preview} = useSearch(entryRoute)

  const handlePreviewChange = useCallback(() => {
    navigate({searchUpdates: {preview: preview ? undefined : true}})
  }, [navigate, preview])

  return (
    <FormGroup key='preview'>
      <FormControlLabel
        control={
          <Checkbox checked={!!preview} onChange={handlePreviewChange} />
        }
        label='Preview'
      />
    </FormGroup>
  )
}
