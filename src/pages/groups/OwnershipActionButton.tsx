import {useQuery} from '@tanstack/react-query'

import {useOwnership} from '../../api/mutations'
import {
  getIncomingGroupOwnershipTransferStateOptions,
  getUserOptions,
} from '../../api/queries'
import useApi from '../../api/useApi'
import OwnershipActionButton from '../../components/ownership/OwnershipActionButton'
import {useOwnershipActionController} from '../../components/ownership/useOwnershipActionController'
import {GraphUserGroupResponse} from '../../models/groupTypes'

type GroupOwnershipActionButtonProps = {
  group: GraphUserGroupResponse
}

export default function GroupOwnershipActionButton({
  group,
}: GroupOwnershipActionButtonProps) {
  const api = useApi()

  const groupId = group.group_id as string
  const {mutate, isPending} = useOwnership('group', groupId)

  const {
    data: incomingTransferState,
    isLoading: isIncomingTransferStateLoading,
  } = useQuery({
    ...getIncomingGroupOwnershipTransferStateOptions(api!, groupId),
    enabled: Boolean(api),
  })
  const {data: pendingSourceUser} = useQuery({
    ...getUserOptions(api!, incomingTransferState?.source_user_id as string),
    enabled: Boolean(api) && Boolean(incomingTransferState?.source_user_id),
  })

  const hasPendingIncomingTransfer = incomingTransferState?.pending === true
  const transferId = incomingTransferState?.transfer_id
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

  if (!hasPendingIncomingTransfer) {
    return null
  }

  return (
    <OwnershipActionButton
      open={open}
      onOpen={handleOpen}
      onClose={handleClose}
      resourceType='group'
      resourceName={group.group_name || groupId}
      pendingSourceUserName={pendingSourceUser?.username}
      submitError={submitError}
      isPending={isPending}
      activeAction={activeAction}
      onSubmit={handleSubmit}
      isButtonLoading={isIncomingTransferStateLoading}
      isButtonDisabled={isIncomingTransferStateLoading}
    />
  )
}
