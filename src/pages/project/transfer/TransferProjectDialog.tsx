import {
  Alert,
  AlertTitle,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  LinearProgress,
  TextField,
  Tooltip,
} from '@mui/material'
import {Dispatch, SetStateAction, useEffect, useMemo, useState} from 'react'

import SelectEmbargoLength from '../../../components/input/SelectEmbargoLength'
import useRouteData from '../../../components/routing/useRouteData'
import Help from '../../../components/values/actions/Help'
import {useIsApiLoading} from '../../../hooks/useApi'
import {isValidHttpUrl} from '../../../utils/utils'
import projectRoute from '../projectRoute'
import ConfirmTransferProjectDialog from './ConfirmTransferDialog'

interface Props {
  open: boolean
  setOpen: Dispatch<SetStateAction<boolean>>
}
const TransferProjectDialog = ({open, setOpen}: Props) => {
  const project = useRouteData(projectRoute)
  const [authToken, setAuthToken] = useState('')
  const [targetDeploymentUrl, setTargetDeploymentUrl] = useState('')
  const [touched, setTouched] = useState({
    targetDeploymentUrl: false,
  })
  const [targetDeploymentUrlError, setTargetDeploymentUrlError] = useState<
    string | null
  >(null)
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false)
  const [embargo, setEmbargo] = useState(
    project.embargo_length === undefined ? 0 : project.embargo_length,
  )
  const formIsValid = useMemo(() => {
    if (targetDeploymentUrlError) return false
    if (!authToken) return false
    if (!targetDeploymentUrl) return false

    return true
  }, [authToken, targetDeploymentUrl, targetDeploymentUrlError])
  const [isLoading] = useIsApiLoading()

  const isPublished = project.published
  const showFailedPublishExternally =
    project?.current_process === '_publish_externally' &&
    project?.process_status === 'FAILURE' &&
    !isLoading
  const showSuccessPublishExternally =
    project?.current_process === '_publish_externally' &&
    project?.process_status === 'SUCCESS' &&
    !isLoading

  const handleCancel = () => {
    setOpen(false)
  }
  const handleSubmit = () => {
    if (targetDeploymentUrl && !isValidHttpUrl(targetDeploymentUrl)) {
      return
    }
    setOpenConfirmDialog(true)
  }

  const cleanUpPublishErrorMessage = (error: string) => {
    let cleaned = error
    if (
      cleaned.includes('Project is already published to the central NOMAD.')
    ) {
      cleaned = cleaned.replace('the central NOMAD', 'the target deployment')
    }
    cleaned = cleaned.replace('AssertionError: ', '')
    return cleaned
  }
  useEffect(() => {
    if (!touched.targetDeploymentUrl) {
      // Only trigger validation errors when the field has been touched
      return
    }
    if (!targetDeploymentUrl) {
      setTargetDeploymentUrlError('Target deployment is required')
    } else if (!isValidHttpUrl(targetDeploymentUrl)) {
      setTargetDeploymentUrlError('Input should be a valid URL')
    } else if (targetDeploymentUrl.startsWith('Berarer')) {
      setTargetDeploymentUrlError('Remove the "Bearer" prefix')
    } else if (!targetDeploymentUrl.endsWith('/api')) {
      setTargetDeploymentUrlError('Input should end with "/api"')
    } else {
      setTargetDeploymentUrlError(null)
    }
  }, [targetDeploymentUrl, touched.targetDeploymentUrl])

  return (
    <Dialog open={open && !!isPublished} disableEscapeKeyDown>
      <DialogTitle>Transfer Project</DialogTitle>
      <DialogContent>
        <ConfirmTransferProjectDialog
          embargo={embargo}
          authToken={authToken}
          open={openConfirmDialog}
          setOpen={setOpenConfirmDialog}
          targetDeploymentUrl={targetDeploymentUrl}
        />
        {isLoading && <LinearProgress />}
        <DialogContentText
          sx={{marginBottom: 15, marginTop: isLoading ? 10 : 0}}
        >
          Once the transfer begins, the process may take some time to complete.
          You can safely close the page while the transfer is in progress.
        </DialogContentText>
        <DialogContentText sx={{marginBottom: 20}}>
          The transfer requires that the target deployment is network-accessible
          from the source deployment. E.g. if the target deployment is protected
          by a VPN, the publish action may fail due to connectivity
          restrictions.
        </DialogContentText>
        <DialogContentText sx={{marginBottom: 5}}>
          Target deployment API URL*
        </DialogContentText>
        <TextField
          placeholder='https://nomad-lab.eu/prod/v1/api'
          required
          value={targetDeploymentUrl}
          onChange={(e) => setTargetDeploymentUrl(e.target.value)}
          onBlur={() =>
            setTouched((prev) => ({...prev, targetDeploymentUrl: true}))
          }
          error={!!targetDeploymentUrlError}
          helperText={
            targetDeploymentUrl
              ? targetDeploymentUrlError || 'Target: External Oasis'
              : 'Destination system URL required'
          }
          fullWidth
          disabled={!!isLoading}
        />
        <DialogContentText
          sx={{
            marginTop: 15,
            marginBottom: 5,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          Access Token*{' '}
          <span>
            <Tooltip title='Access Token help'>
              <Help
                content={`
The access token is a temporary credential used to securely authorize the publish action to an external system. It is generated using the authenticated user's credentials, ensuring that the project is uploaded on behalf of that specific user. Check the [documentation](https://nomad-lab.eu/prod/v1/docs/howto/programmatic/api.html#authentication) to know how to get an access token from the transfer destination.
`}
              />
            </Tooltip>
          </span>
        </DialogContentText>
        <TextField
          required
          value={authToken}
          onChange={(e) => setAuthToken(e.target.value)}
          disabled={!isPublished || !!isLoading}
          fullWidth
          type='password'
          placeholder='Token'
        />
        <DialogContentText sx={{marginTop: 15, marginBottom: 5}}>
          Embargo period
        </DialogContentText>
        <SelectEmbargoLength
          embargo={embargo}
          onChange={setEmbargo}
          disabledReason={
            !authToken ? 'Provide an Access Token' : isLoading ? ' ' : ''
          }
          hideLabel
        />
        {showFailedPublishExternally && !isLoading && (
          <Alert severity='error' sx={{width: 'auto', marginTop: 20}}>
            <AlertTitle>Last transfer failed</AlertTitle>
            {cleanUpPublishErrorMessage(
              project?.errors?.[0] || 'Unknown error',
            )}
          </Alert>
        )}
        {showSuccessPublishExternally && !isLoading && (
          <Alert severity='success' sx={{width: 'auto', marginTop: 20}}>
            Last external publication succeded
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <span style={{flexGrow: 1}} />
        <Button onClick={handleCancel} color='secondary' disabled={!!isLoading}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          color='secondary'
          disabled={!formIsValid || !!isLoading}
        >
          Submit
        </Button>
      </DialogActions>
    </Dialog>
  )
}
export default TransferProjectDialog
