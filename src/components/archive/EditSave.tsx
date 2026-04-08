import {Button, Tooltip} from '@mui/material'
import {useParams} from '@tanstack/react-router'

import {useArchiveEdit} from '../../api/mutations'
import {SaveIcon} from '../misc/icons'
import {serializeArchiveChanges} from './editArchive'
import {useArchiveChanges} from './useArchive'

export default function EditSave() {
  const {entryId} = useParams({strict: false})
  const {changeStack, clearChangeStack} = useArchiveChanges()
  const {mutate: saveChanges, isPending} = useArchiveEdit(entryId as string)

  const save = () => {
    const apiChanges = serializeArchiveChanges(changeStack)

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
