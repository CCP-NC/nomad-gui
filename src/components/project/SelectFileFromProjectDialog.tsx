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
  /** Called with the selected paths; holds a single path unless `multiple`. */
  onAccept?: (filePaths: string[]) => void
  initialFilePath?: string
  multiple?: boolean
}

const width = '450px'
const InnerDialog = ({open, setOpen, onAccept}: Props) => {
  const {selectedFiles} = useFilesTree()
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
        {selectedFiles.length > 0 && (
          <Card sx={{padding: 2, maxWidth: width, marginTop: 2}}>
            <Typography variant='h3'>
              {selectedFiles.length > 1 ? 'Selected files' : 'Selected file'}
            </Typography>
            {selectedFiles.map((filePath) => (
              <Box key={filePath}>
                Path: <code>{filePath}</code>
              </Box>
            ))}
          </Card>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpen(false)}>Cancel</Button>
        <Button
          onClick={() => {
            setOpen(false)
            onAccept?.(selectedFiles)
          }}
          disabled={selectedFiles.length === 0}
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
      mode={props.multiple ? 'multi-file-select' : 'single-file-select'}
      initialFilePath={props.initialFilePath}
      // providing the path ensure that the correct branch will be opened at the begining
      path={props.initialFilePath}
    >
      <InnerDialog {...props} />
    </FilesTreeProvider>
  )
}

export default SelectFileFromProjectDialog
