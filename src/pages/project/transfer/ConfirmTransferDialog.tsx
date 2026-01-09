import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'
import {Dispatch, SetStateAction} from 'react'

import {ProjectTransferParams, useProjectTransfer} from '../../../api/mutations'
import {useErrors} from '../../../legacy/components/errors'
import {Route as projectRoute} from '../../../routes/projects/$projectId'

interface ConfirmDialogProps {
  open: boolean
  setOpen: Dispatch<SetStateAction<boolean>>
  embargo: number
  authToken: string
  targetDeploymentUrl: string
}

function ConfirmTransferProjectDialog({
  open,
  setOpen,
  embargo,
  authToken,
  targetDeploymentUrl,
}: ConfirmDialogProps) {
  const {projectId} = projectRoute.useParams()
  const {raiseError} = useErrors()
  const {mutate: transferProject, isPending} = useProjectTransfer(projectId)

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
    transferProject(cleaned as unknown as ProjectTransferParams, {
      onError: raiseError,
    })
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
          <Button onClick={() => setOpen(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={handlePublish} disabled={!authToken || isPending}>
            Transfer to external deployment
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
export default ConfirmTransferProjectDialog
