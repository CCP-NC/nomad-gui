import {Button, Tooltip} from '@mui/material'
import {useParams} from '@tanstack/react-router'

import {useArchiveEdit} from '../../api/mutations'
import {MSectionResponse} from '../../models/graphResponseModels'
import {SaveIcon} from '../misc/icons'
import {useArchiveChanges} from './useArchive'

export default function EditSave() {
  const {entryId} = useParams({strict: false})
  const {changeStack, clearChangeStack} = useArchiveChanges()
  const {mutate: saveChanges, isPending} = useArchiveEdit(entryId as string)

  const save = () => {
    const apiChanges = changeStack.map((change) => {
      const apiChange = {
        ...change,
      }
      const newValue = change.new_value as MSectionResponse

      if (newValue?.m_def) {
        apiChange.new_value = {
          ...newValue,
        }
        delete (apiChange.new_value as MSectionResponse)['m_def']
      }
      if (apiChange.oldValue) {
        delete apiChange['oldValue']
      }

      return apiChange
    })

    saveChanges(apiChanges, {
      onSuccess: () => {
        clearChangeStack()
      },
    })
  }

  return (
    <Tooltip
      title={
        changeStack.length === 0
          ? 'No changes to save'
          : isPending
            ? 'Saving changes...'
            : 'Save changes to archive'
      }
    >
      <span>
        <Button
          disabled={changeStack.length === 0 || isPending}
          variant='contained'
          onClick={save}
          startIcon={<SaveIcon />}
        >
          Save
        </Button>
      </span>
    </Tooltip>
  )
}
