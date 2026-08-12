import {Button, CircularProgress, Paper} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useEffect, useState} from 'react'

import {useEditProjectMetadata} from '../../../api/mutations'
import {getProjectOptions} from '../../../api/queries'
import useApi from '../../../api/useApi'
import {GroupIcon} from '../../../components/misc/icons'
import {PageActions} from '../../../components/page/PageActions'
import CollaboratorSelector from '../../../components/projectSettings/CollaboratorSelector'
import {GraphUserResponse, RestUserGroup} from '../../../models/groupTypes'
import {UploadMemberRole} from '../../../models/uploadTypes'
import {Route as projectRoute} from '../../../routes/projects/$projectId'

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
  const [groups, setGroups] = useState<
    {role: UploadMemberRole; info: RestUserGroup}[]
  >([])
  const [users, setUsers] = useState<
    {role: UploadMemberRole; info: GraphUserResponse}[]
  >([])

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
        setGroups(
          projectGroups.data.map((group) =>
            coauthor_groups?.includes(group.group_id as string)
              ? {role: 'coauthor', info: group}
              : {role: 'reviewer', info: group},
          ),
        )
      })
    }

    const coauthorList: {role: UploadMemberRole; info: GraphUserResponse}[] =
      coauthors?.map((user) => ({role: 'coauthor', info: user})) || []
    const reviewerList: {role: UploadMemberRole; info: GraphUserResponse}[] =
      reviewers?.map((user) => ({role: 'reviewer', info: user})) || []
    setUsers([...coauthorList, ...reviewerList])
  }, [coauthor_groups, coauthors, reviewer_groups, reviewers, api])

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
    } catch {
      // Handled natively
    }
  }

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
          onUsersChanged={setUsers}
          onGroupsChanged={setGroups}
          compactTable
        />
      </Paper>
    </>
  )
}
