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
import {useSnackbar} from '../snackbar/useSnackbar'

export type AssignProjectDoiButtonProps = {
  project: ProjectResponse
  disabled?: boolean
}

const AssignProjectDoiButton = ({
  project,
  disabled,
}: AssignProjectDoiButtonProps) => {
  const [isOpen, setIsOpen] = useState(false)

  const projectId = project.upload_id! // should not be optional
  const {
    mutate: assignProjectDoi,
    isPending,
    error,
    reset,
  } = useAssignProjectDoi()
  const {showSnackbar} = useSnackbar()
  // Progress stays visible once the DOI is assigned, so that the closing dialog
  // does not show its confirmation content again while fading out
  const isAssigning = isPending || !!project.doi?.id

  const handleOpen = () => {
    reset()
    setIsOpen(true)
  }

  const handleAssignDoi = () => {
    assignProjectDoi(
      {projectId},
      {
        onSuccess: () =>
          showSnackbar('DOI assigned successfully.', {variant: 'success'}),
      },
    )
  }

  return (
    <>
      <Dialog
        // Closes once the assigned DOI shows up in the project data
        open={isOpen && !project.doi?.id}
        onClose={isAssigning ? undefined : () => setIsOpen(false)}
        maxWidth='sm'
        fullWidth
      >
        <DialogTitle>Assign DOI</DialogTitle>
        <DialogContent>
          <Stack gap={2}>
            <DialogContentText>
              {isAssigning
                ? 'DOI assignment in progress... Please wait.'
                : 'Assign a DOI to your project to ensure it is citable and discoverable.'}
            </DialogContentText>
            {!isAssigning && (
              <WarningListBox
                texts={[
                  'DOI assignment is irreversible',
                  'DOI will be permanently associated with this project',
                ]}
              />
            )}
            {isAssigning && (
              <Box display='flex' justifyContent='center' sx={{mt: 2}}>
                <CircularProgress size={30} />
              </Box>
            )}
            {error && (
              <Alert severity='error' sx={{mt: 2}}>
                {error.message || 'An error occurred while assigning the DOI.'}
              </Alert>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsOpen(false)} disabled={isAssigning}>
            Cancel
          </Button>
          <Button
            onClick={handleAssignDoi}
            color='primary'
            variant='contained'
            disabled={isAssigning}
          >
            Assign DOI
          </Button>
        </DialogActions>
      </Dialog>

      <Button
        variant='outlined'
        disabled={disabled || !!project.doi?.id || !project.published}
        onClick={handleOpen}
        startIcon={<AssignDoiIcon />}
      >
        Assign DOI
      </Button>
    </>
  )
}

export default AssignProjectDoiButton
