import {
  Button,
  Card,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material'
import {Box} from '@mui/system'

import {FilesTreeInner} from '../page/FilesTree'
import FilesTreeProvider from '../page/FilesTreeProvider'
import useFilesTree from '../page/useFilesTree'

interface Props {
  open: boolean
  setOpen: (open: boolean) => void
  projectId: string
  onAccept?: (filePath: string) => void
  initialFilePath?: string
}

const width = '450px'
const InnerDialog = ({open, setOpen, onAccept}: Props) => {
  const {selectedFile} = useFilesTree()
  return (
    <Dialog open={open} onClose={() => setOpen?.(false)} maxWidth='sm'>
      <DialogTitle>Select a file from the project</DialogTitle>
      <DialogContent>
        <Box
          sx={{display: 'flex', flexDirection: 'row', gap: 2, height: '50vh'}}
        >
          <Box>
            <FilesTreeInner hideHeader width={width} />
          </Box>
        </Box>
        {selectedFile && (
          <Card sx={{padding: 2, maxWidth: width, marginTop: 2}}>
            <Typography variant='h3'>Selected file</Typography>
            <Box>
              Path: <code>{selectedFile}</code>{' '}
            </Box>
          </Card>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpen(false)}>Cancel</Button>
        <Button
          onClick={() => {
            setOpen(false)
            onAccept?.(selectedFile!)
          }}
          disabled={!selectedFile}
          variant='contained'
        >
          Accept
        </Button>
      </DialogActions>
    </Dialog>
  )
}

const SelectFileFromProjectDialog = (props: Props) => {
  if (!props.open) {
    return null
  }
  return (
    <FilesTreeProvider
      projectId={props.projectId}
      mode='single-file-select'
      initialFilePath={props.initialFilePath}
      // providing the path ensure that the correct branch will be opened at the begining
      path={props.initialFilePath}
    >
      <InnerDialog {...props} />
    </FilesTreeProvider>
  )
}

export default SelectFileFromProjectDialog
