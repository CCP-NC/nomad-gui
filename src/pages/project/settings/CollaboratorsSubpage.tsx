import {Button, CircularProgress, Paper} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useEffect, useRef, useState} from 'react'

import {useEditProjectMetadata} from '../../../api/mutations'
import {getProjectOptions} from '../../../api/queries'
import useApi from '../../../api/useApi'
import {GroupIcon} from '../../../components/misc/icons'
import {PageActions} from '../../../components/page/PageActions'
import CollaboratorSelector from '../../../components/projectSettings/CollaboratorSelector'
import {RestUserGroup} from '../../../models/groupTypes'
import {UploadMemberRole} from '../../../models/uploadTypes'
import {Route as projectRoute} from '../../../routes/projects/$projectId'
import {useProjectSettingsUnsavedChanges} from './ProjectSettingsUnsavedChanges'

export default function CollaboratorsSubpage() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const {mutateAsync: editProjectMetadata, isPending: loading} =
    useEditProjectMetadata()
  const {data} = useSuspenseQuery(getProjectOptions(api!, projectId))
  const isSaving = loading || data.process_status === 'PENDING'

  const {
    coauthors,
    coauthor_groups,
    reviewers,
    reviewer_groups,
    viewer_groups,
  } = data
  const originalUsers = [
    ...(coauthors?.map((user) => ({role: 'coauthor' as const, info: user})) ||
      []),
    ...(reviewers?.map((user) => ({role: 'reviewer' as const, info: user})) ||
      []),
  ]
  const [groups, setGroups] = useState<
    {role: UploadMemberRole; info: RestUserGroup}[]
  >([])
  const [users, setUsers] = useState(originalUsers)
  const [isChanged, setIsChanged] = useState(false)
  const initialGroups = useRef<typeof groups>([])
  const initialUsers = useRef(originalUsers)

  useEffect(() => {
    if (
      (coauthor_groups && coauthor_groups.length > 0) ||
      (reviewer_groups && reviewer_groups.length > 0)
    ) {
      const queryString = [
        ...(coauthor_groups || []),
        ...(reviewer_groups || []),
      ]
        .map((id) => `group_id=${encodeURIComponent(id)}`)
        .join('&')

      api.groups(`groups?${queryString}`).then((projectGroups) => {
        const coauthorGroupIds = new Set(coauthor_groups)
        const loadedGroups = projectGroups.data.map((group) =>
          coauthorGroupIds.has(group.group_id as string)
            ? {role: 'coauthor' as const, info: group}
            : {role: 'reviewer' as const, info: group},
        )
        initialGroups.current = loadedGroups
        setGroups(loadedGroups)
      })
    }
  }, [coauthor_groups, reviewer_groups, api])

  const handleSaveSettings = async () => {
    const coauthorIds = users
      .filter((user) => user.role == 'coauthor')
      .map((user) => user.info.user_id as string)
    const coauthorGroups = groups
      .filter((group) => group.role == 'coauthor')
      .map((group) => group.info.group_id as string)
    const reviewerIds = users
      .filter((user) => user.role == 'reviewer')
      .map((user) => user.info.user_id as string)
    const reviewerGroups = groups
      .filter((group) => group.role == 'reviewer')
      .map((group) => group.info.group_id as string)

    // Preserve visibility setting
    const isPublic = viewer_groups?.includes('all')
    if (isPublic) {
      reviewerGroups.push('all')
    }

    const edit: Record<string, unknown> = {
      metadata: {
        coauthors: coauthorIds,
        coauthor_groups: coauthorGroups,
        reviewers: reviewerIds,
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
    setGroups(initialGroups.current)
    setUsers(initialUsers.current)
    setIsChanged(false)
  }

  useProjectSettingsUnsavedChanges(isChanged, {
    onDiscard: handleDiscard,
    onSave: handleSaveSettings,
  })

  return (
    <>
      <PageActions
        icon={<GroupIcon color='primary' />}
        title='Collaborators'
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
        md={{
          right: (
            <>
              <Button
                onClick={handleSaveSettings}
                variant='contained'
                color='primary'
                disabled={isSaving}
                startIcon={
                  isSaving ? (
                    <CircularProgress color='inherit' size={20} />
                  ) : null
                }
              >
                {isSaving ? 'Saving...' : 'Save'}
              </Button>
            </>
          ),
        }}
      />
      <Paper sx={{px: 2, pb: 2}}>
        <CollaboratorSelector
          users={users}
          groups={groups}
          onUsersChanged={(updatedUsers) => {
            setUsers(updatedUsers)
            setIsChanged(true)
          }}
          onGroupsChanged={(updatedGroups) => {
            setGroups(updatedGroups)
            setIsChanged(true)
          }}
          compactTable
        />
      </Paper>
    </>
  )
}
