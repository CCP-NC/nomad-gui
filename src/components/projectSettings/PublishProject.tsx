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

type PublishProjectCardProps = {
  project: ProjectResponse
  isVisibleForAll: boolean
  onPublishComplete: (error: string | null) => void
}

export default function PublishProjectCard({
  project,
  isVisibleForAll,
  onPublishComplete,
}: PublishProjectCardProps) {
  const {mutate: publishProject} = usePublishProject()
  const {mutate: liftProjectEmbargo} = useLiftProjectEmbargo()
  const [embargo, setEmbargo] = useState(project.embargo_length ?? 0)
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false)
  const [openEmbargoConfirmDialog, setOpenEmbargoConfirmDialog] =
    useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingError, setProcessingError] = useState<string | null>(null)

  useEffect(() => {
    if (isProcessing) {
      if (project.published || project.process_status === 'SUCCESS') {
        setIsProcessing(false)
        setOpenConfirmDialog(false)
        setOpenEmbargoConfirmDialog(false)
        onPublishComplete(null)
      } else if (
        project.process_status === 'FAILURE' ||
        project.process_status === 'FAILED'
      ) {
        setIsProcessing(false)
        setProcessingError(project.last_status_message || 'Workflow failed.')
      }
    }
  }, [
    project.process_status,
    project.published,
    isProcessing,
    onPublishComplete,
    project.last_status_message,
  ])

  const handlePublish = async () => {
    setIsProcessing(true)
    setProcessingError(null)
    publishProject(
      {projectId: project.upload_id!, embargoLength: embargo},
      {
        onError: (error) => {
          setIsProcessing(false)
          setProcessingError(
            (error as Error)?.message || 'An error occurred during publishing.',
          )
        },
      },
    )
  }

  const handleLiftEmbargo = () => {
    setIsProcessing(true)
    setProcessingError(null)
    liftProjectEmbargo(
      {projectId: project.upload_id!},
      {
        onError: (error) => {
          setIsProcessing(false)
          setProcessingError(
            (error as Error)?.message ||
              'An error occurred while lifting the embargo.',
          )
        },
      },
    )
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
              <Alert severity='info'>
                {`This project has already been published under embargo for ${project.embargo_length} months starting from ${new Date(project.publish_time).toLocaleDateString()}.`}
              </Alert>
            ) : (
              <Alert severity='success'>
                This project has already been published.
              </Alert>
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
                  onClick={() => setOpenConfirmDialog(true)}
                  disabled={project.process_running}
                >
                  {buttonLabel}
                </Button>
              </Box>
            </Stack>
          )}
          {project.published &&
            project?.with_embargo &&
            project?.embargo_length &&
            project.embargo_length > 0 && (
              <Button
                onClick={() => setOpenEmbargoConfirmDialog(true)}
                variant='contained'
                color='primary'
                disabled={!!project.process_running}
              >
                Lift Embargo
              </Button>
            )}
          <Dialog
            open={openEmbargoConfirmDialog}
            aria-describedby='alert-dialog-description'
            onClose={
              isProcessing
                ? undefined
                : () => setOpenEmbargoConfirmDialog(false)
            }
          >
            <DialogContent>
              <DialogContentText id='alert-dialog-description'>
                {isProcessing
                  ? 'Lifting embargo in progress... Please wait.'
                  : 'You are about to lift the embargo. The data will be publicly accessible.'}
              </DialogContentText>
              {isProcessing && (
                <Box display='flex' justifyContent='center' sx={{mt: 2}}>
                  <CircularProgress size={30} />
                </Box>
              )}
              {processingError && (
                <Alert severity='error' sx={{mt: 2}}>
                  {processingError}
                </Alert>
              )}
            </DialogContent>
            <DialogActions>
              <Button
                onClick={() => setOpenEmbargoConfirmDialog(false)}
                autoFocus
                disabled={isProcessing}
              >
                Cancel
              </Button>
              <Button onClick={handleLiftEmbargo} disabled={isProcessing}>
                Lift Embargo
              </Button>
            </DialogActions>
          </Dialog>
        </CardContent>
      </Card>

      <Dialog
        open={openConfirmDialog}
        onClose={isProcessing ? undefined : () => setOpenConfirmDialog(false)}
        maxWidth='sm'
        fullWidth
      >
        <DialogTitle>Confirm Publishing</DialogTitle>
        <DialogContent>
          <Stack gap={2}>
            <DialogContentText>
              {isProcessing
                ? 'Publishing in progress... Please wait.'
                : 'This action is permanent and cannot be undone.'}
            </DialogContentText>
            {isProcessing && (
              <Box display='flex' justifyContent='center' sx={{mt: 2}}>
                <CircularProgress size={30} />
              </Box>
            )}
            {processingError && (
              <Alert severity='error' sx={{mt: 2}}>
                {processingError}
              </Alert>
            )}
            {!isProcessing && (
              <WarningListBox
                texts={[
                  'Files and entries become immutable',
                  'Project becomes publicly visible',
                  'You can assign a DOI after publishing',
                ]}
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setOpenConfirmDialog(false)}
            disabled={isProcessing}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePublish}
            color='primary'
            variant='contained'
            disabled={isProcessing}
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
        // sx={{ml: 2}}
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
