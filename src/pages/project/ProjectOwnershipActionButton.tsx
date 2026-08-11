import {useQuery} from '@tanstack/react-query'

import {useOwnership} from '../../api/mutations'
import {getUserOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import OwnershipActionButton from '../../components/ownership/OwnershipActionButton'
import {useOwnershipActionController} from '../../components/ownership/useOwnershipActionController'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

type ProjectOwnershipActionButtonProps = {
  project: ProjectResponse
  transferId?: string
  sourceUserId?: string
}

export default function ProjectOwnershipActionButton({
  project,
  transferId,
  sourceUserId,
}: ProjectOwnershipActionButtonProps) {
  const api = useApi()

  const projectId = project.upload_id as string
  const {mutate, isPending} = useOwnership('upload', projectId)
  const {data: pendingSourceUser} = useQuery({
    ...getUserOptions(api!, sourceUserId as string),
    enabled: Boolean(api) && Boolean(sourceUserId),
  })
  const {
    open,
    activeAction,
    submitError,
    handleClose,
    handleOpen,
    handleSubmit,
  } = useOwnershipActionController({
    transferId,
    mutate,
    isPending,
  })

  return (
    <OwnershipActionButton
      open={open}
      onOpen={handleOpen}
      onClose={handleClose}
      resourceType='project'
      resourceName={project.upload_name || projectId}
      pendingSourceUserName={pendingSourceUser?.username}
      submitError={submitError}
      isPending={isPending}
      activeAction={activeAction}
      onSubmit={handleSubmit}
    />
  )
}
