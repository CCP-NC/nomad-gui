import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  FormHelperText,
  Input,
  InputLabel,
  Link,
  MenuItem,
  Select,
  Stack,
  Typography,
} from '@mui/material'
import PropTypes from 'prop-types'
import React, {useEffect, useState} from 'react'

import {useLiftProjectEmbargo, usePublishProject} from '../../api/mutations'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {WarningListBox} from '../WarningListBox'
import {PublishIcon} from '../misc/icons'
import {useSnackbar} from '../snackbar/useSnackbar'
import {formatDate} from '../../utils/date'

type PublishProjectCardProps = {
  project: ProjectResponse
  isVisibleForAll: boolean
}

type ProjectMutation = {
  isPending: boolean
  isSuccess: boolean
  error: Error | null
}

/**
 * Derives the progress and error state of a mutation that starts a project
 * process. The mutation only starts the process, so the outcome is read from
 * the (polled) project data. Progress stays visible once the outcome is done,
 * so that a closing dialog does not show its confirmation content again while
 * fading out.
 */
function getProcessState(
  mutation: ProjectMutation,
  project: ProjectResponse,
  isDone: boolean,
  fallbackErrorMessage: string,
) {
  const processRunning = !!project.process_running
  const processFailed =
    project.process_status === 'FAILURE' || project.process_status === 'FAILED'
  const isProcessing = mutation.isPending || processRunning || isDone
  let error: string | null = null
  if (mutation.error) {
    error = mutation.error.message || fallbackErrorMessage
  } else if (mutation.isSuccess && !processRunning && processFailed) {
    error = project.last_status_message || 'Workflow failed.'
  }
  return {isProcessing, error}
}

export default function PublishProjectCard({
  project,
  isVisibleForAll,
}: PublishProjectCardProps) {
  const publish = usePublishProject()
  const liftEmbargo = useLiftProjectEmbargo()
  const {showSnackbar} = useSnackbar()
  const [embargo, setEmbargo] = useState(project.embargo_length ?? 0)
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false)
  const [openEmbargoConfirmDialog, setOpenEmbargoConfirmDialog] =
    useState(false)

  const isPublished = !!project.published
  const hasEmbargo =
    isPublished && !!project.with_embargo && (project.embargo_length ?? 0) > 0
  const {isProcessing: isPublishing, error: publishError} = getProcessState(
    publish,
    project,
    isPublished,
    'An error occurred during publishing.',
  )
  const {isProcessing: isLiftingEmbargo, error: liftEmbargoError} =
    getProcessState(
      liftEmbargo,
      project,
      !hasEmbargo,
      'An error occurred while lifting the embargo.',
    )

  // The mutations only start the processes, so success is only known once the
  // outcome shows up in the project data
  useEffect(() => {
    if (publish.isSuccess && isPublished) {
      showSnackbar('Project published successfully.', {variant: 'success'})
    }
  }, [publish.isSuccess, isPublished, showSnackbar])
  useEffect(() => {
    if (liftEmbargo.isSuccess && !hasEmbargo) {
      showSnackbar('Embargo lifted successfully.', {variant: 'success'})
    }
  }, [liftEmbargo.isSuccess, hasEmbargo, showSnackbar])

  const handleOpenConfirmDialog = () => {
    publish.reset()
    setOpenConfirmDialog(true)
  }

  const handleOpenEmbargoConfirmDialog = () => {
    liftEmbargo.reset()
    setOpenEmbargoConfirmDialog(true)
  }

  const handlePublish = () => {
    publish.mutate({projectId: project.upload_id!, embargoLength: embargo})
  }

  const handleLiftEmbargo = () => {
    liftEmbargo.mutate({projectId: project.upload_id!})
  }

  const buttonLabel = embargo > 0 ? 'Publish with embargo' : 'Publish'

  return (
    <>
      <Card>
        <CardContent>
          {project.published ? (
            project.with_embargo &&
            project.embargo_length &&
            project.publish_time &&
            project.embargo_length > 0 ? (
              <Typography>
                {`This project has been published under embargo for ${project.embargo_length} months starting from ${formatDate(project.publish_time, 'date')}.`}
              </Typography>
            ) : (
              <Typography>This project has been published.</Typography>
            )
          ) : (
            <Stack gap={2}>
              <Typography>
                Your project will move from your private staging area into the
                public NOMAD repository. Files and entries become permanently
                read-only and cannot be edited or deleted. You may optionally
                set an embargo period to keep files hidden while metadata stays
                visible.
              </Typography>
              <Box>
                <EmbargoSelect
                  embargo={embargo}
                  onChange={setEmbargo}
                  disabledReason={
                    isVisibleForAll
                      ? 'Project is publicly visible, embargo disabled'
                      : ''
                  }
                />
              </Box>
              <Typography>
                All public data is licensed under{' '}
                <Link
                  href='https://creativecommons.org/licenses/by/4.0/'
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  CC BY 4.0
                </Link>
                .
              </Typography>
              <Box sx={{display: 'flex', justifyContent: 'flex-end'}}>
                <Button
                  variant='contained'
                  color='primary'
                  startIcon={<PublishIcon />}
                  onClick={handleOpenConfirmDialog}
                  disabled={!!project.process_running}
                >
                  {buttonLabel}
                </Button>
              </Box>
            </Stack>
          )}
          {hasEmbargo && (
            <Button
              onClick={handleOpenEmbargoConfirmDialog}
              variant='contained'
              color='primary'
              disabled={!!project.process_running}
              sx={{mt: 1}}
            >
              Lift Embargo
            </Button>
          )}
          <Dialog
            // Closes once the lifted embargo shows up in the project data
            open={openEmbargoConfirmDialog && hasEmbargo}
            aria-describedby='alert-dialog-description'
            onClose={
              isLiftingEmbargo
                ? undefined
                : () => setOpenEmbargoConfirmDialog(false)
            }
          >
            <DialogTitle>Confirm Lifting Embargo</DialogTitle>
            <DialogContent>
              <Stack gap={2}>
                <DialogContentText id='alert-dialog-description'>
                  {isLiftingEmbargo
                    ? 'Lifting embargo in progress... Please wait.'
                    : 'This action is permanent and cannot be undone.'}
                </DialogContentText>
                <WarningListBox
                  texts={['Project becomes immediately publicly visible']}
                />
                {isLiftingEmbargo && (
                  <Box display='flex' justifyContent='center' sx={{mt: 2}}>
                    <CircularProgress size={30} />
                  </Box>
                )}
                {liftEmbargoError && (
                  <Alert severity='error' sx={{mt: 2}}>
                    {liftEmbargoError}
                  </Alert>
                )}
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button
                onClick={() => setOpenEmbargoConfirmDialog(false)}
                autoFocus
                disabled={isLiftingEmbargo}
              >
                Cancel
              </Button>
              <Button
                onClick={handleLiftEmbargo}
                disabled={isLiftingEmbargo}
                color='primary'
                variant='contained'
              >
                Lift Embargo
              </Button>
            </DialogActions>
          </Dialog>
        </CardContent>
      </Card>

      <Dialog
        // Closes once the publication shows up in the project data
        open={openConfirmDialog && !project.published}
        onClose={isPublishing ? undefined : () => setOpenConfirmDialog(false)}
        maxWidth='sm'
        fullWidth
      >
        <DialogTitle>Confirm Publishing</DialogTitle>
        <DialogContent>
          <Stack gap={2}>
            <DialogContentText>
              {isPublishing
                ? 'Publishing in progress... Please wait.'
                : 'This action is permanent and cannot be undone.'}
            </DialogContentText>
            {!isPublishing && (
              <WarningListBox
                texts={[
                  'Files and entries become immutable',
                  'Project becomes publicly visible',
                  'You can assign a DOI after publishing',
                ]}
              />
            )}
            {isPublishing && (
              <Box display='flex' justifyContent='center'>
                <CircularProgress size={30} />
              </Box>
            )}
            {publishError && <Alert severity='error'>{publishError}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setOpenConfirmDialog(false)}
            disabled={isPublishing}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePublish}
            color='primary'
            variant='contained'
            disabled={isPublishing}
          >
            {buttonLabel}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

function EmbargoSelect({
  embargo,
  onChange,
  disabledReason,
}: {
  embargo: number
  onChange: (value: number) => void
  disabledReason: string
}) {
  return (
    <FormControl>
      <InputLabel shrink htmlFor='embargo-label-placeholder'>
        Embargo period
      </InputLabel>
      <Select
        value={embargo}
        onChange={(event) => onChange(event.target.value as number)}
        input={<Input name='embargo' id='embargo-label-placeholder' />}
        displayEmpty
        name='embargo'
        variant={'outlined'}
        disabled={!!disabledReason}
      >
        <MenuItem value={0}>
          <em>No embargo</em>
        </MenuItem>
        <MenuItem value={3}>3</MenuItem>
        <MenuItem value={6}>6</MenuItem>
        <MenuItem value={12}>12</MenuItem>
        <MenuItem value={24}>24</MenuItem>
        <MenuItem value={36}>36</MenuItem>
      </Select>
      <FormHelperText>
        {disabledReason ||
          (embargo > 0
            ? 'months before the data becomes public'
            : 'publish without embargo')}
      </FormHelperText>
    </FormControl>
  )
}

EmbargoSelect.propTypes = {
  embargo: PropTypes.number,
  onChange: PropTypes.func,
  disabledReason: PropTypes.string,
}

export {EmbargoSelect}
