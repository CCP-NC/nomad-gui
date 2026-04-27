import {Button, CircularProgress} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useState} from 'react'

import {getProjectQuery} from '../../../api/queries'
import useApi from '../../../api/useApi'
import {VisibleIcon} from '../../../components/misc/icons'
import {PageActions} from '../../../components/page/PageActions'
import VisibilityControl, {
  VisibilityOption,
} from '../../../components/projectSettings/Visibility'
import {Route as projectRoute} from '../../../routes/projects/$projectId'

export default function VisibilitySubpage() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const {data} = useSuspenseQuery(getProjectQuery(api!, projectId))

  const {viewer_groups, reviewer_groups} = data
  const [visibility, setVisibility] = useState<VisibilityOption>(
    !viewer_groups?.includes('all') ? 'private' : 'all',
  )
  const [loading, setLoading] = useState(false)

  const handleSaveSettings = async () => {
    if (!api) return

    setLoading(true)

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
      await api.post(`uploads/${projectId}/edit`, edit, undefined)
    } finally {
      setLoading(false)
    }
  }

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
              disabled={loading}
              startIcon={
                loading ? <CircularProgress color='inherit' size={20} /> : null
              }
            >
              {loading ? 'Saving...' : 'Save'}
            </Button>
          ),
        }}
      />
      <VisibilityControl
        visibility={visibility}
        onChange={(updatedVisibility) => setVisibility(updatedVisibility)}
      />
    </>
  )
}
