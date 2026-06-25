import {Button, CircularProgress} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useState} from 'react'

import {useEditProjectMetadata} from '../../../api/mutations'
import {getProjectOptions} from '../../../api/queries'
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
  const {mutateAsync: editProjectMetadata, isPending: loading} =
    useEditProjectMetadata()
  const {data} = useSuspenseQuery(getProjectOptions(api!, projectId))
  const isSaving = loading || data.process_status === 'PENDING'
  const snackbar = useSnackbar()

  const {
    main_author,
    upload_name: originalProjectName,
    published,
    viewer_groups,
  } = data
  const isVisibleForAll = viewer_groups?.includes('all') ?? false
  const [projectName, setProjectName] = useState(originalProjectName)

  const handleSaveSettings = async () => {
    const edit: Record<string, unknown> = {
      metadata: {
        upload_name: projectName,
      },
    }
    try {
      await editProjectMetadata({projectId, edit})
      snackbar.showSnackbar('Project settings saved successfully.', {
        variant: 'success',
      })
    } catch (error) {
      snackbar.showError(error)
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
