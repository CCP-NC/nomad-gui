import {Box, Button, CircularProgress} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useEffect, useState} from 'react'

import ErrorMessage from '../../components/app/ErrorMessage'
import {PageTitle} from '../../components/page/Page'
import AccessControl from '../../components/projectSettings/AccessControl'
import DeleteProjectCard from '../../components/projectSettings/DeleteProject'
import ProjectInfo from '../../components/projectSettings/ProjectInfo'
import PublishProjectCard from '../../components/projectSettings/PublishProject'
import TransferProject from '../../components/projectSettings/TransferProject'
import VisibilityControl, {
  VisibilityOption,
} from '../../components/projectSettings/Visibility'
import useApi from '../../hooks/useApi'
import useAuth from '../../hooks/useAuth'
import {GraphUserResponse, RestUserGroup} from '../../models/groupTypes'
import {UploadMemberRole} from '../../models/uploadTypes'
import {getProjectQuery} from '../../queries/queries'
import {Route as projectRoute} from '../../routes/projects/$projectId'

export default function ProjectSettings() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const {data} = useSuspenseQuery(getProjectQuery(api!, projectId))

  const {
    main_author,
    upload_name: originalProjectName,
    coauthors,
    viewer_groups,
    coauthor_groups,
    reviewers,
    reviewer_groups,
    published,
  } = data
  const [groups, setGroups] = useState<
    {role: UploadMemberRole; info: RestUserGroup}[]
  >([])
  const [users, setUsers] = useState<
    {role: UploadMemberRole; info: GraphUserResponse}[]
  >([])
  const [projectName, setProjectName] = useState(originalProjectName)
  const [visibility, setVisibility] = useState<VisibilityOption>(
    !viewer_groups?.includes('all') ? 'private' : 'all',
  )
  const [loading, setLoading] = useState(false)
  const setError = useState<string | null>(null)[1]
  const {user} = useAuth()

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

      api?.groups(`groups?${queryString}`).then((projectGroups) => {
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

  if (
    !user?.profile?.sub ||
    !main_author?.user_id ||
    user?.profile?.sub != main_author?.user_id
  ) {
    return <ErrorMessage error={new Error('Page not found')} />
  }

  const handleSaveSettings = async () => {
    if (!api) return

    setLoading(true)
    setError(null)

    const coauthors = users
      .filter((user) => user.role == 'coauthor')
      .map((user) => user.info.user_id as string)
    const coauthorGroups = groups
      .filter((group) => group.role == 'coauthor')
      .map((group) => group.info.group_id as string)
    const reviewers = users
      .filter((user) => user.role == 'reviewer')
      .map((user) => user.info.user_id as string)
    let reviewerGroups = groups
      .filter((group) => group.role == 'reviewer')
      .map((group) => group.info.group_id as string)

    if (visibility === 'all') {
      reviewerGroups.push('all')
    } else {
      reviewerGroups = reviewerGroups.filter((group) => group !== 'all')
    }

    const edit: Record<string, unknown> = {
      metadata: {
        upload_name: projectName,
        coauthors: coauthors,
        coauthor_groups: coauthorGroups,
        reviewers: reviewers,
        reviewer_groups: reviewerGroups,
      },
    }

    try {
      await api.post(`uploads/${projectId}/edit`, edit, undefined)
    } catch (err) {
      if (err) {
        setError('Unable to save the settings')
      }
    } finally {
      setLoading(false)
    }
  }

  const handlePublishComplete = (error: string | null) => {
    setError(error)
    if (!error) {
      window.location.reload()
    }
  }

  return (
    <>
      <PageTitle
        title='Project settings'
        actions={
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
        }
      />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <ProjectInfo
          projectName={projectName || ''}
          onProjectNameChange={(updatedProjectName) =>
            setProjectName(updatedProjectName)
          }
          owner={main_author?.name || ''}
          projectId={projectId || ''}
        />
        <AccessControl
          users={users}
          groups={groups}
          onUsersChanged={(updatedUsers) => setUsers(updatedUsers)}
          onGroupsChanged={(updatedGroups) => setGroups(updatedGroups)}
        />
        <VisibilityControl
          visibility={visibility}
          onChange={(updatedVisibility) => setVisibility(updatedVisibility)}
        />
        <PublishProjectCard
          project={data}
          isVisibleForAll={visibility == 'all'}
          onPublishComplete={handlePublishComplete}
        />
        <TransferProject project={data} />
        <DeleteProjectCard disabled={published} projectId={projectId} />
      </Box>
    </>
  )
}
