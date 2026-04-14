import {
  Button,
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
  const {mutate: assignProjectDoi, isPending} = useAssignProjectDoi()

  const handleAssignDoi = () => {
    setIsOpen(false)
    assignProjectDoi({projectId})
  }

  return (
    <>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        maxWidth='sm'
        fullWidth
      >
        <DialogTitle>Assign DOI</DialogTitle>
        <DialogContent>
          <Stack gap={2}>
            <DialogContentText>
              Assign a DOI to your project to ensure it is citable and
              discoverable.
            </DialogContentText>
            <WarningListBox
              texts={[
                'DOI assignment is irreversible',
                'DOI will be permanently associated with this project',
              ]}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsOpen(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={handleAssignDoi} disabled={isPending}>
            Assign DOI
          </Button>
        </DialogActions>
      </Dialog>

      <Button
        variant='outlined'
        disabled={project.doi?.id || !project.published}
        onClick={() => setIsOpen(true)}
        startIcon={<AssignDoiIcon />}
      >
        Assign DOI
      </Button>
    </>
  )
}

export default AssignProjectDoiButton
