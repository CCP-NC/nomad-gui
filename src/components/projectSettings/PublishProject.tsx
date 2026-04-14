import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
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
import React, {useState} from 'react'

import {useLiftProjectEmbargo, usePublishProject} from '../../api/mutations'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {WarningListBox} from '../WarningListBox'
import {PublishIcon} from '../misc/icons'
import {useSnackbar} from '../snackbar/useSnackbar'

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
  const {showError} = useSnackbar()
  const {mutate: publishProject} = usePublishProject()
  const {mutate: liftProjectEmbargo} = useLiftProjectEmbargo()
  const [embargo, setEmbargo] = useState(project.embargo_length ?? 0)
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false)
  const [openEmbargoConfirmDialog, setOpenEmbargoConfirmDialog] =
    useState(false)

  const handlePublish = async () => {
    setOpenConfirmDialog(false)
    publishProject(
      {projectId: project.upload_id!, embargoLength: embargo},
      {
        onSuccess: () => onPublishComplete(null),
        onError: (error) => showError(error),
      },
    )
  }

  const handleLiftEmbargo = () => {
    setOpenEmbargoConfirmDialog(false)
    liftProjectEmbargo(
      {projectId: project.upload_id!},
      {
        onSuccess: () => onPublishComplete(null),
        onError: (error) => showError(error),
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
              <Alert severity='error'>
                Publishing is <strong>permanent</strong>. Files and entries
                become read-only and{' '}
                <strong>cannot be edited or deleted</strong>.
              </Alert>
              <Typography>
                Your project will move from your private staging area into the
                public NOMAD repository. You may optionally set an embargo
                period to keep files hidden while metadata stays visible.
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
                <Link to='https://creativecommons.org/licenses/by/4.0/'>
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
            onClose={() => setOpenEmbargoConfirmDialog(false)}
          >
            <DialogContent>
              <DialogContentText id='alert-dialog-description'>
                You are about to lift the embargo. The data will be publicly
                accessible.
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button
                onClick={() => setOpenEmbargoConfirmDialog(false)}
                autoFocus
              >
                Cancel
              </Button>
              <Button onClick={handleLiftEmbargo}>Lift Embargo</Button>
            </DialogActions>
          </Dialog>
        </CardContent>
      </Card>

      <Dialog
        open={openConfirmDialog}
        onClose={() => setOpenConfirmDialog(false)}
        maxWidth='sm'
        fullWidth
      >
        <DialogTitle>Confirm Publishing</DialogTitle>
        <DialogContent>
          <Stack gap={2}>
            <DialogContentText>
              This action is permanent and cannot be undone.
            </DialogContentText>
            <WarningListBox
              texts={[
                'Files and entries become immutable',
                'Project becomes publicly visible',
                'You can assign a DOI after publishing',
              ]}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConfirmDialog(false)}>Cancel</Button>
          <Button onClick={handlePublish} color='primary' variant='contained'>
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
