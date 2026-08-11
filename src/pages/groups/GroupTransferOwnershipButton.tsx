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
import useAuth from '../../hooks/useAuth'
import {GraphUserGroupResponse} from '../../models/groupTypes'

type GroupTransferOwnershipButtonProps = {
  group: GraphUserGroupResponse
}

export default function GroupTransferOwnershipButton({
  group,
}: GroupTransferOwnershipButtonProps) {
  const api = useApi()
  const {user} = useAuth()
  const member = group.members_info?.find((m) => m.user_id == user?.profile.sub)
  const owner = member?.role === 'owner'
  const {showError, showSnackbar} = useSnackbar()

  const {mutate, isPending} = useOwnership('group', group.group_id as string)

  const {data: transferState, isLoading: isTransferStateLoading} = useQuery({
    ...getOwnershipTransferStateOptions(
      api!,
      'group',
      group.group_id as string,
      'outgoing',
    ),
    enabled: Boolean(api) && owner,
  })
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
    canManageTransfer: owner,
    showSnackbar,
    showError,
  })

  if (!owner) {
    return null
  }

  return (
    <TransferOwnershipButton
      onOpen={handleOpen}
      open={open}
      onClose={handleClose}
      isTransferStateLoading={isTransferStateLoading}
      hasPendingTransfer={hasPendingTransfer}
      resourceType='group'
      resourceName={group.group_name || (group.group_id as string)}
      targetUser={targetUser}
      onUserSelected={handleUserSelected}
      submitError={submitError}
      isPending={isPending}
      activeAction={activeAction}
      canSubmit={canSubmit}
      onSubmit={handleSubmit}
      onCancelPendingRequest={handleCancelPendingRequest}
      pendingTargetUserName={pendingTargetUser?.username}
    />
  )
}
