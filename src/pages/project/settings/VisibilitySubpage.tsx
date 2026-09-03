import {Button, CircularProgress} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useState} from 'react'

import {useEditProjectMetadata} from '../../../api/mutations'
import {getProjectOptions} from '../../../api/queries'
import useApi from '../../../api/useApi'
import {VisibleIcon} from '../../../components/misc/icons'
import {PageActions} from '../../../components/page/PageActions'
import VisibilityControl, {
  VisibilityOption,
} from '../../../components/projectSettings/Visibility'
import {Route as projectRoute} from '../../../routes/projects/$projectId'
import {useProjectSettingsUnsavedChanges} from './ProjectSettingsUnsavedChanges'

export default function VisibilitySubpage() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const {mutateAsync: editProjectMetadata, isPending: loading} =
    useEditProjectMetadata()
  const {data} = useSuspenseQuery(getProjectOptions(api!, projectId))
  const isSaving = loading || data.process_status === 'PENDING'

  const {viewer_groups, reviewer_groups} = data
  const [visibility, setVisibility] = useState<VisibilityOption>(
    !viewer_groups?.includes('all') ? 'private' : 'all',
  )
  const [isChanged, setIsChanged] = useState(false)

  const handleSaveSettings = async () => {
    // Preserve existing reviewer groups while updating visibility
    let reviewerGroups = [...(reviewer_groups || [])]

    if (visibility === 'all') {
      if (!reviewerGroups.includes('all')) {
        reviewerGroups.push('all')
      }
    } else {
      reviewerGroups = reviewerGroups.filter((group) => group !== 'all')
    }

    const edit: Record<string, unknown> = {
      metadata: {
        reviewer_groups: reviewerGroups,
      },
    }

    try {
      await editProjectMetadata({projectId, edit})
      setIsChanged(false)
      return true
    } catch {
      // Handled natively
      return false
    }
  }

  const handleDiscard = () => {
    setVisibility(!viewer_groups?.includes('all') ? 'private' : 'all')
    setIsChanged(false)
  }

  useProjectSettingsUnsavedChanges(isChanged, {
    onDiscard: handleDiscard,
    onSave: handleSaveSettings,
  })

  return (
    <>
      <PageActions
        icon={<VisibleIcon color='primary' />}
        title='Visibility'
        xs={{
          right: (
            <Button
              onClick={handleSaveSettings}
              variant='contained'
              color='primary'
              disabled={isSaving}
              startIcon={
                isSaving ? <CircularProgress color='inherit' size={20} /> : null
              }
            >
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          ),
        }}
      />
      <VisibilityControl
        visibility={visibility}
        onChange={(updatedVisibility) => {
          setVisibility(updatedVisibility)
          setIsChanged(true)
        }}
      />
    </>
  )
}
