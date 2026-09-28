import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Typography,
} from '@mui/material'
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
import {useSnackbar} from '../../../components/snackbar/useSnackbar'
import config from '../../../config'
import {usePermissions} from '../../../hooks/usePermissions'
import {Route as projectRoute} from '../../../routes/projects/$projectId'
import TransferOwnershipButton from '../ProjectTransferOwnershipButton'
import TransferProjectButton from '../transfer/TransferProjectButton'
import {useProjectSettingsUnsavedChanges} from './ProjectSettingsUnsavedChanges'

export default function ProjectInfoSubpage() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const {mutateAsync: editProjectMetadata, isPending: loading} =
    useEditProjectMetadata()
  const {data} = useSuspenseQuery(getProjectOptions(api!, projectId))
  const isSaving = loading || data.process_status === 'PENDING'
  const snackbar = useSnackbar()
  // Coauthors can use these settings too, except the main author only actions
  const {isMainAuthor} = usePermissions(data)

  const {
    main_author,
    upload_name: originalProjectName,
    published,
    viewer_groups,
  } = data
  const isVisibleForAll = viewer_groups?.includes('all') ?? false
  const [projectName, setProjectName] = useState(originalProjectName)
  const [description, setDescription] = useState(data.description || '')
  const [isChanged, setIsChanged] = useState(false)

  const handleSaveSettings = async () => {
    const edit: Record<string, unknown> = {
      metadata: {
        upload_name: projectName,
        description,
      },
    }
    try {
      await editProjectMetadata({projectId, edit})
      snackbar.showSnackbar('Project settings saved successfully.', {
        variant: 'success',
      })
      setIsChanged(false)
      return true
    } catch (error) {
      snackbar.showError(error)
      return false
    }
  }

  const handleDiscard = () => {
    setProjectName(originalProjectName)
    setDescription(data.description || '')
    setIsChanged(false)
  }

  useProjectSettingsUnsavedChanges(isChanged, {
    onDiscard: handleDiscard,
    onSave: handleSaveSettings,
  })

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
        onProjectNameChange={(updatedProjectName) => {
          setProjectName(updatedProjectName)
          setIsChanged(true)
        }}
        onDescriptionChange={(updatedDescription) => {
          setDescription(updatedDescription)
          setIsChanged(true)
        }}
        owner={main_author?.name || ''}
        projectId={projectId || ''}
        description={description}
      />

      <PageActions title='Publish' icon={<PublishIcon color='primary' />} />
      <PublishProjectCard project={data} isVisibleForAll={isVisibleForAll} />

      {config?.datacite?.enabled && (
        <>
          <PageActions
            icon={<AssignDoiIcon color='primary' />}
            title='Digital Object Identifier (DOI)'
          />
          <ProjectDoi project={data} canAssign={isMainAuthor} />
        </>
      )}

      <PageActions icon={<TransferIcon color='primary' />} title='Transfer' />
      <Card>
        <CardContent>
          <Typography variant='body1'>
            This feature allows you to transfer project ownership to another
            user. The target user can then accept the transfer request and
            become the new owner of this project.
          </Typography>
          {!isMainAuthor && (
            <Typography variant='body2' color='text.secondary'>
              Only the project owner can transfer ownership.
            </Typography>
          )}
          <Box display='flex' justifyContent='flex-end'>
            <TransferOwnershipButton project={data} disabled={!isMainAuthor} />
          </Box>

          <Divider sx={{my: 2}} />

          <Typography variant='body1'>
            This feature allows you to transfer a published project to an
            external deployment. The transferred project will remain published
            in the target system under the embargo period you select.
          </Typography>
          <Box display='flex' justifyContent='flex-end'>
            <TransferProjectButton project={data} />
          </Box>
        </CardContent>
      </Card>

      <PageActions icon={<DeleteIcon color='primary' />} title='Delete' />
      <DeleteProjectCard
        disabled={published || !isMainAuthor}
        note={
          isMainAuthor
            ? undefined
            : 'Only the project owner can delete this project.'
        }
        projectId={projectId}
      />
    </>
  )
}
