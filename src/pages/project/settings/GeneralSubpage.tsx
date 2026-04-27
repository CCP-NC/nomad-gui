import {Button, CircularProgress} from '@mui/material'
import {useQueryClient, useSuspenseQuery} from '@tanstack/react-query'
import {useState} from 'react'

import {getProjectQuery} from '../../../api/queries'
import useApi from '../../../api/useApi'
import {
  AssignDoiIcon,
  DeleteIcon,
  InfoIcon,
  PublishIcon,
  TransferIcon,
} from '../../../components/misc/icons'
import {PageActions} from '../../../components/page/PageActions'
import DeleteProjectCard from '../../../components/projectSettings/DeleteProject'
import ProjectDoi from '../../../components/projectSettings/ProjectDoi'
import ProjectInfo from '../../../components/projectSettings/ProjectInfo'
import PublishProjectCard from '../../../components/projectSettings/PublishProject'
import TransferProject from '../../../components/projectSettings/TransferProject'
import {useSnackbar} from '../../../components/snackbar/useSnackbar'
import config from '../../../config'
import {Route as projectRoute} from '../../../routes/projects/$projectId'

export default function ProjectInfoSubpage() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const {data} = useSuspenseQuery(getProjectQuery(api!, projectId))
  const snackbar = useSnackbar()
  const queryClient = useQueryClient()

  const {
    main_author,
    upload_name: originalProjectName,
    published,
    viewer_groups,
  } = data
  const isVisibleForAll = viewer_groups?.includes('all') ?? false
  const [projectName, setProjectName] = useState(originalProjectName)
  const [loading, setLoading] = useState(false)

  const handleSaveSettings = async () => {
    if (!api) return

    setLoading(true)

    const edit: Record<string, unknown> = {
      metadata: {
        upload_name: projectName,
      },
    }
    try {
      await api.post(`uploads/${projectId}/edit`, edit, undefined)
      queryClient.invalidateQueries({queryKey: ['project', projectId]})
      snackbar.showSnackbar('Project settings saved successfully.', {
        variant: 'success',
      })
    } catch (error) {
      snackbar.showError(error)
    } finally {
      setLoading(false)
    }
  }

  const handlePublishComplete = (error: string | null) => {
    if (!error) {
      window.location.reload()
    }
  }

  return (
    <>
      <PageActions
        icon={<InfoIcon color='primary' />}
        title='General'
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
      <ProjectInfo
        projectName={projectName || ''}
        onProjectNameChange={(updatedProjectName) =>
          setProjectName(updatedProjectName)
        }
        owner={main_author?.name || ''}
        projectId={projectId || ''}
      />

      <PageActions title='Publish' icon={<PublishIcon color='primary' />} />
      <PublishProjectCard
        project={data}
        isVisibleForAll={isVisibleForAll}
        onPublishComplete={handlePublishComplete}
      />

      {config?.datacite?.enabled && (
        <>
          <PageActions
            icon={<AssignDoiIcon color='primary' />}
            title='Digital Object Identifier (DOI)'
          />
          <ProjectDoi project={data} />
        </>
      )}

      <PageActions icon={<TransferIcon color='primary' />} title='Transfer' />
      <TransferProject project={data} />

      <PageActions icon={<DeleteIcon color='primary' />} title='Delete' />
      <DeleteProjectCard disabled={published} projectId={projectId} />
    </>
  )
}
