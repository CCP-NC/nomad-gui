import {Button, Tooltip} from '@mui/material'
import {useParams} from '@tanstack/react-router'
import {useAsyncFn} from 'react-use'

import useAuth from '../../hooks/useAuth'
import {MSectionResponse} from '../../models/graphResponseModels'
import {archiveEditApi} from '../../utils/api'
import {assert} from '../../utils/utils'
import {SaveIcon} from '../misc/icons'
import {useReload} from '../routing/useReload'
import {useArchiveChanges} from './useArchive'

export default function EditSave() {
  const {user} = useAuth()
  const reload = useReload()
  const {entryId} = useParams({strict: false})
  const {changeStack, clearChangeStack} = useArchiveChanges()

  const [saving, save] = useAsyncFn(async () => {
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

    assert(user, 'User must be defined at this point')
    await archiveEditApi(entryId as string, apiChanges, user)
    clearChangeStack()
    reload()
  }, [changeStack, clearChangeStack, reload])

  return (
    <Tooltip
      title={
        changeStack.length === 0
          ? 'No changes to save'
          : saving.loading
            ? 'Saving changes...'
            : 'Save changes to archive'
      }
    >
      <span>
        <Button
          disabled={changeStack.length === 0 || saving.loading}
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
