import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'
import {Dispatch, SetStateAction} from 'react'

import useRoute from '../../../components/routing/useRoute'
import useRouteData from '../../../components/routing/useRouteData'
import useApi, {useIsApiLoading} from '../../../hooks/useApi'
import {useErrors} from '../../../legacy/components/errors'
import projectRoute from '../projectRoute'

interface ConfirmDialogProps {
  open: boolean
  setOpen: Dispatch<SetStateAction<boolean>>
  embargo: number
  authToken: string
  targetDeploymentUrl: string
}
interface HandlePublishInput {
  embargo_length: string
  auth_token: string
  target_deployment_url: string
}
function ConfirmTransferProjectDialog({
  open,
  setOpen,
  embargo,
  authToken,
  targetDeploymentUrl,
}: ConfirmDialogProps) {
  const api = useApi()
  const {reload} = useRoute()
  const {upload_id: projectId} = useRouteData(projectRoute)
  const [isLoading] = useIsApiLoading()
  const {raiseError} = useErrors()

  const handlePublishExternally = ({
    embargo_length,
    auth_token,
    target_deployment_url,
  }: HandlePublishInput) => {
    if (api) {
      api
        .post(`uploads/${projectId}/action/transfer`, {
          embargo_length,
          auth_token,
          target_deployment_url,
        })
        .then(() => {
          reload()
        })
        .catch(raiseError)
    }
  }
  const handlePublish = () => {
    setOpen(false)
    const body = {
      embargo_length: embargo,
      auth_token: authToken,
      target_deployment_url: targetDeploymentUrl,
    }
    const cleaned: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(body)) {
      if (value || value === 0) {
        cleaned[key] = value
      }
    }
    handlePublishExternally(cleaned as unknown as HandlePublishInput)
  }

  return (
    <>
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>
          Confirm that you want to transfer the project to an external
          deployment
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            You are about to transfer this project to{' '}
            <strong>{targetDeploymentUrl || 'central NOMAD'}</strong>.
          </DialogContentText>
          <DialogContentText>
            Please note that this project will be published under the account
            that you used to generate the access token.
          </DialogContentText>
          <DialogContentText>
            The project will be published to the target deployment with the
            chosen <strong>embargo period</strong> (
            {embargo === 0 ? (
              <strong>no embargo</strong>
            ) : (
              <strong>{`${embargo} months`}</strong>
            )}
            ). Please check the external deployment for the status of the
            project. If this project is already transferred to the destination,
            this action has no effect.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} disabled={!!isLoading}>
            Cancel
          </Button>
          <Button onClick={handlePublish} disabled={!authToken || !!isLoading}>
            Transfer to external deployment
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
export default ConfirmTransferProjectDialog
