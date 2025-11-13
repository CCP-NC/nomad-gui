import {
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
  MenuItem,
  Select,
  Typography,
} from '@mui/material'
import PropTypes from 'prop-types'
import React, {useState} from 'react'

import {PublishIcon} from '../../components/misc/icons'
import useApi from '../../hooks/useApi'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import Markdown from '../markdown/Markdown'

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
  const api = useApi()
  const [embargo, setEmbargo] = useState(project.embargo_length ?? 0)
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false)
  const [openEmbargoConfirmDialog, setOpenEmbargoConfirmDialog] =
    useState(false)

  const handlePublish = async () => {
    setOpenConfirmDialog(false)
    api
      ?.post(
        `uploads/${project.upload_id}/action/publish?embargo_length=${embargo}&to_central_nomad=false`,
      )
      .then(() => {
        onPublishComplete(null)
      })
      .catch((error) => {
        onPublishComplete(error)
      })
  }

  const handleLiftEmbargo = () => {
    setOpenEmbargoConfirmDialog(false)
    api
      ?.post(`uploads/${project.upload_id}/edit`, {
        metadata: {embargo_length: 0},
      })
      .then(() => {
        onPublishComplete(null)
      })
      .catch((error) => {
        onPublishComplete(error)
      })
  }

  const buttonLabel = embargo > 0 ? 'Archive with embargo' : 'Archive'

  return (
    <>
      <Card>
        <CardContent>
          <Typography variant='h2' sx={{mb: 2}}>
            Archive Project
          </Typography>

          {project.published ? (
            <Typography variant='body1'>
              {project.with_embargo &&
              project.embargo_length &&
              project.publish_time &&
              project.embargo_length > 0
                ? `This project has already been archived under embargo for ${project.embargo_length} months starting from ${new Date(project.publish_time).toLocaleDateString()}.`
                : 'This project has already been archived.'}
            </Typography>
          ) : (
            <>
              <Markdown
                content={`If you archive this project, it will move out of your private staging area into the public NOMAD archive. This step is irreversible and will make your data immutable — it can no longer be changed.

You may optionally place the project under embargo. During an embargo, basic metadata is visible, but files and content are hidden. After the embargo expires (up to 36 months), all content will be made public. You can also lift the embargo earlier if desired.

All public data is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).`}
              />
              <Box sx={{mt: 2}}>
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
            </>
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
      >
        <DialogTitle>Confirm Archiving</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to archive this project? This action is final
            and cannot be undone. Files and entries will become immutable.
          </DialogContentText>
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
            : 'archive without embargo')}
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
