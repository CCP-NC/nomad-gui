import {Button, Tooltip} from '@mui/material'
import {useParams} from '@tanstack/react-router'

import {useArchiveEdit} from '../../api/mutations'
import {SaveIcon} from '../misc/icons'
import {useArchiveChanges} from './useArchive'
import {cleanUpArchiveChanges, serializeArchiveChanges} from './utils'

export default function EditSave() {
  const {entryId} = useParams({strict: false})
  const {changeStack, clearChangeStack} = useArchiveChanges()
  const {mutateAsync: saveChanges, isPending} = useArchiveEdit(
    entryId as string,
    {onSaveConfirmed: clearChangeStack},
  )

  const save = async () => {
    const cleanedChanges = cleanUpArchiveChanges(changeStack)
    const apiChanges = serializeArchiveChanges(cleanedChanges)
    await saveChanges(apiChanges)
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
          onClick={() => void save()}
          startIcon={<SaveIcon />}
        >
          Save
        </Button>
      </span>
    </Tooltip>
  )
}
