import {
  Alert,
  AlertTitle,
  Box,
  Button,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  TextField,
  Tooltip,
} from '@mui/material'
import {Dispatch, SetStateAction, useEffect, useMemo, useState} from 'react'

import {ProjectTransferParams, useProjectTransfer} from '../../../api/mutations'
import ShowMoreButton from '../../../components/buttons/ShowMoreButton'
import SelectEmbargoLength from '../../../components/input/SelectEmbargoLength'
import ProjectTransferOptionsFields, {
  defaultProjectTransferOptions,
  projectTransferOptionsAreValid,
} from '../../../components/project/ProjectTransferOptionsFields'
import {useSnackbar} from '../../../components/snackbar/useSnackbar'
import Help from '../../../components/values/actions/Help'
import {UploadResponse as ProjectResponse} from '../../../models/graphResponseModels'
import {Route as projectRoute} from '../../../routes/projects/$projectId'
import {ENV} from '../../../utils/env'
import {isValidHttpUrl} from '../../../utils/utils'

interface Props {
  project: ProjectResponse
  open: boolean
  setOpen: Dispatch<SetStateAction<boolean>>
}
const TransferProjectDialog = ({project, open, setOpen}: Props) => {
  const [authToken, setAuthToken] = useState('')
  const [targetDeploymentUrl, setTargetDeploymentUrl] = useState('')
  const [touched, setTouched] = useState({
    targetDeploymentUrl: false,
  })
  const [targetDeploymentUrlError, setTargetDeploymentUrlError] = useState<
    string | null
  >(null)
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false)
  const [transferOptions, setTransferOptions] = useState<
    Record<string, boolean>
  >(defaultProjectTransferOptions)
  const [embargo, setEmbargo] = useState(
    project.embargo_length === undefined ? 0 : project.embargo_length,
  )
  const authTokenError = /^\s*bearer\s/i.test(authToken)
    ? 'Remove the "Bearer" prefix'
    : null
  const formIsValid = useMemo(() => {
    if (targetDeploymentUrlError) return false
    if (authTokenError) return false
    if (!authToken) return false
    if (!targetDeploymentUrl) return false
    if (!projectTransferOptionsAreValid(transferOptions)) return false

    return true
  }, [
    authToken,
    authTokenError,
    targetDeploymentUrl,
    targetDeploymentUrlError,
    transferOptions,
  ])
  const {projectId} = projectRoute.useParams()
  const {
    mutate: transferProject,
    isPending,
    isSuccess,
    error,
    reset,
  } = useProjectTransfer(projectId)
  const {showSnackbar} = useSnackbar()
  // Progress stays visible once the project is transferred, so that the
  // closing dialog does not show the form again while fading out
  const isLoading = isPending || isSuccess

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
    const body = {
      embargo_length: embargo,
      auth_token: authToken,
      target_deployment_url: targetDeploymentUrl,
      ...transferOptions,
    }
    const cleaned: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(body)) {
      if (value !== undefined && value !== '' && value !== null) {
        cleaned[key] = value
      }
    }
    transferProject(cleaned as unknown as ProjectTransferParams, {
      onSuccess: () => {
        setOpen(false)
        showSnackbar('Project transferred successfully.', {variant: 'success'})
      },
    })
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
    } else if (!targetDeploymentUrl.endsWith('/api')) {
      setTargetDeploymentUrlError('Input should end with "/api"')
    } else {
      setTargetDeploymentUrlError(null)
    }
  }, [targetDeploymentUrl, touched.targetDeploymentUrl])

  return (
    <Dialog
      open={open && !!isPublished}
      disableEscapeKeyDown
      // Resets the request state only once closed, so that it does not change
      // while the dialog fades out
      slotProps={{transition: {onExited: reset}}}
    >
      <DialogTitle>Transfer Project</DialogTitle>
      <DialogContent>
        <Stack gap={2}>
          <DialogContentText>
            Once the transfer begins, the process may take some time to
            complete. You can safely close the page while the transfer is in
            progress. Please check the target deployment for the status of the
            project. If this project is already transferred to the destination,
            this action has no effect.
          </DialogContentText>
          <Alert severity='info'>
            The transfer requires that the target deployment is
            network-accessible from the source deployment. For example, if the
            target deployment is protected by a VPN, the transfer may fail due
            to connectivity restrictions.
          </Alert>
          <Box>
            <DialogContentText color='text.primary' sx={{mb: 0.5}}>
              Target deployment API URL{' '}
              <Box component='span' sx={{color: 'error.main'}}>
                *
              </Box>
            </DialogContentText>
            <TextField
              placeholder='https://nomad-lab.eu/prod/v1/api'
              name='targetDeploymentUrl'
              autoComplete='off'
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
          </Box>
          <Box>
            <DialogContentText
              color='text.primary'
              sx={{
                mb: 0.5,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              Personal Access Token (PAT)
              <Box component='span' sx={{color: 'error.main', ml: 0.5}}>
                *
              </Box>{' '}
              <span>
                <Tooltip title='Personal Access Token help'>
                  <Help
                    content={`
    A Personal Access Token (PAT) from the transfer destination authorizes NOMAD to import the project into your account there. Create the token on the destination deployment and grant it at least the \`uploads:import\` scope. The token remains valid until its configured expiration date or until you revoke it. See the [documentation](${ENV.DOCS_URL}/howto/manage/program/auth.html) for instructions.
    `}
                  />
                </Tooltip>
              </span>
            </DialogContentText>
            <TextField
              required
              value={authToken}
              onChange={(e) => setAuthToken(e.target.value)}
              error={!!authTokenError}
              helperText={authTokenError}
              disabled={!isPublished || !!isLoading}
              fullWidth
              type='password'
              // Prevent the browser from treating the URL + PAT fields as a login
              // form and autofilling saved credentials for this site.
              name='personalAccessToken'
              autoComplete='new-password'
              placeholder='Personal Access Token'
            />
          </Box>
          <Box>
            <DialogContentText color='text.primary' sx={{mb: 0.5}}>
              Embargo period
            </DialogContentText>
            <SelectEmbargoLength
              embargo={embargo}
              onChange={setEmbargo}
              disabledReason={isLoading ? ' ' : ''}
              hideLabel
            />
          </Box>
          <Box>
            <ShowMoreButton
              expanded={showAdvancedOptions}
              onToggle={setShowAdvancedOptions}
              label='Show advanced options'
              expandedLabel='Hide advanced options'
            />
            <Collapse in={showAdvancedOptions} unmountOnExit>
              <Box sx={{mt: 1}}>
                <ProjectTransferOptionsFields
                  options={transferOptions}
                  onChange={(key, value) =>
                    setTransferOptions((previous) => ({
                      ...previous,
                      [key]: value,
                    }))
                  }
                />
              </Box>
            </Collapse>
          </Box>
          {isLoading && (
            <Box display='flex' justifyContent='center'>
              <CircularProgress size={30} />
            </Box>
          )}
          {error && (
            <Alert severity='error'>
              {error.message ||
                'An error occurred while transferring the project.'}
            </Alert>
          )}
          {!projectTransferOptionsAreValid(transferOptions) && (
            <Alert severity='warning'>
              Include raw files or processed archives, or both.
            </Alert>
          )}
          {showFailedPublishExternally && !isLoading && (
            <Alert severity='error' sx={{width: 'auto'}}>
              <AlertTitle>Last transfer failed</AlertTitle>
              {cleanUpPublishErrorMessage(
                project?.errors?.[0] || 'Unknown error',
              )}
            </Alert>
          )}
          {showSuccessPublishExternally && !isLoading && (
            <Alert severity='success' sx={{width: 'auto'}}>
              Last external publication succeeded
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <span style={{flexGrow: 1}} />
        <Button onClick={handleCancel} disabled={!!isLoading}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!formIsValid || !!isLoading}
          color='primary'
          variant='contained'
        >
          Transfer
        </Button>
      </DialogActions>
    </Dialog>
  )
}
export default TransferProjectDialog
