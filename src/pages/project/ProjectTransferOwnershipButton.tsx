import {useQuery} from '@tanstack/react-query'

import {useOwnership} from '../../api/mutations'
import {
  getOwnershipTransferStateOptions,
  getUserOptions,
} from '../../api/queries'
import useApi from '../../api/useApi'
import TransferOwnershipButton from '../../components/ownership/TransferOwnershipButton'
import {useTransferOwnershipController} from '../../components/ownership/useTransferOwnershipController'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

type ProjectTransferOwnershipButtonProps = {
  project: ProjectResponse
  disabled?: boolean
}

export function ProjectTransferOwnershipButton({
  project,
  disabled,
}: ProjectTransferOwnershipButtonProps) {
  const api = useApi()
  const {showError, showSnackbar} = useSnackbar()

  const projectId = project.upload_id as string
  const {data: transferState, isLoading: isTransferStateLoading} = useQuery({
    ...getOwnershipTransferStateOptions(api!, 'upload', projectId, 'outgoing'),
    // Only the main author can transfer, and only they may query the state
    enabled: Boolean(api) && !disabled,
  })
  const {mutate, isPending} = useOwnership('upload', projectId)
  const {data: pendingTargetUser} = useQuery({
    ...getUserOptions(api!, transferState?.target_user_id as string),
    enabled: Boolean(api) && Boolean(transferState?.target_user_id),
  })
  const hasPendingTransfer = transferState?.pending === true
  const {
    open,
    targetUser,
    submitError,
    activeAction,
    canSubmit,
    handleOpen,
    handleClose,
    handleUserSelected,
    handleSubmit,
    handleCancelPendingRequest,
  } = useTransferOwnershipController({
    mutate,
    isPending,
    hasPendingTransfer,
    transferId: transferState?.transfer_id,
    showSnackbar,
    showError,
  })

  return (
    <TransferOwnershipButton
      onOpen={handleOpen}
      open={open}
      onClose={handleClose}
      isTransferStateLoading={isTransferStateLoading}
      hasPendingTransfer={hasPendingTransfer}
      resourceType='project'
      resourceName={project.upload_name || projectId}
      targetUser={targetUser}
      onUserSelected={handleUserSelected}
      submitError={submitError}
      isPending={isPending}
      activeAction={activeAction}
      canSubmit={canSubmit}
      onSubmit={handleSubmit}
      onCancelPendingRequest={handleCancelPendingRequest}
      pendingTargetUserName={pendingTargetUser?.username}
      disabled={disabled}
    />
  )
}

export default ProjectTransferOwnershipButton
