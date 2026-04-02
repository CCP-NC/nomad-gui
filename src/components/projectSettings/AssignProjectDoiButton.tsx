import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'
import {useState} from 'react'

import {useAssignProjectDoi} from '../../api/mutations'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {AssignDoiIcon} from '../misc/icons'

export type AssignProjectDoiButtonProps = {
  project: ProjectResponse
}

const AssignProjectDoiButton = ({project}: AssignProjectDoiButtonProps) => {
  const [isOpen, setIsOpen] = useState(false)

  const projectId = project.upload_id! // should not be optional
  const {mutate: assignProjectDoi, isPending} = useAssignProjectDoi(projectId)

  const handleAssignDoi = () => {
    setIsOpen(false)
    assignProjectDoi()
  }

  return (
    <>
      <Dialog open={isOpen} onClose={() => setIsOpen(false)}>
        <DialogTitle>Assign Project DOI</DialogTitle>
        <DialogContent>
          <DialogContentText>
            You are about to assign a DOI for this project. This cannot be
            undone.
          </DialogContentText>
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
