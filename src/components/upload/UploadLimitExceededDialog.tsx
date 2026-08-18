import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'

type Props = {
  open: boolean
  onClose: () => void
}

export default function UploadLimitExceededDialog({open, onClose}: Props) {
  const navigate = useNavigate()

  const handleGoToProjects = () => {
    onClose()
    navigate({to: '/projects'})
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='xs' fullWidth>
      <DialogTitle>Upload limit reached</DialogTitle>
      <DialogContent>
        <DialogContentText>
          You&apos;ve hit your max unpublished uploads. Head to the projects
          page to free up space by publishing or deleting existing projects.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button variant='contained' onClick={handleGoToProjects}>
          Go to projects
        </Button>
      </DialogActions>
    </Dialog>
  )
}
