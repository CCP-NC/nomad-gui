import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
} from '@mui/material'
import {useState} from 'react'

import {useAssignProjectDoi} from '../../api/mutations'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {WarningListBox} from '../WarningListBox'
import {AssignDoiIcon} from '../misc/icons'

export type AssignProjectDoiButtonProps = {
  project: ProjectResponse
}

const AssignProjectDoiButton = ({project}: AssignProjectDoiButtonProps) => {
  const [isOpen, setIsOpen] = useState(false)

  const projectId = project.upload_id! // should not be optional
  const {
    mutate: assignProjectDoi,
    isPending,
    error,
    reset,
  } = useAssignProjectDoi()

  const handleOpen = () => {
    reset()
    setIsOpen(true)
  }

  const handleAssignDoi = () => {
    assignProjectDoi({projectId})
  }

  return (
    <>
      <Dialog
        // Closes once the assigned DOI shows up in the project data
        open={isOpen && !project.doi?.id}
        onClose={isPending ? undefined : () => setIsOpen(false)}
        maxWidth='sm'
        fullWidth
      >
        <DialogTitle>Assign DOI</DialogTitle>
        <DialogContent>
          <Stack gap={2}>
            <DialogContentText>
              {isPending
                ? 'DOI assignment in progress... Please wait.'
                : 'Assign a DOI to your project to ensure it is citable and discoverable.'}
            </DialogContentText>
            {isPending && (
              <Box display='flex' justifyContent='center' sx={{mt: 2}}>
                <CircularProgress size={30} />
              </Box>
            )}
            {error && (
              <Alert severity='error' sx={{mt: 2}}>
                {error.message || 'An error occurred while assigning the DOI.'}
              </Alert>
            )}
            {!isPending && (
              <WarningListBox
                texts={[
                  'DOI assignment is irreversible',
                  'DOI will be permanently associated with this project',
                ]}
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsOpen(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleAssignDoi}
            color='primary'
            variant='contained'
            disabled={isPending}
          >
            Assign DOI
          </Button>
        </DialogActions>
      </Dialog>

      <Button
        variant='outlined'
        disabled={project.doi?.id || !project.published}
        onClick={handleOpen}
        startIcon={<AssignDoiIcon />}
      >
        Assign DOI
      </Button>
    </>
  )
}

export default AssignProjectDoiButton
