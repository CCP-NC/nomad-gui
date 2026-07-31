import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  Typography,
} from '@mui/material'
import {Box, Stack} from '@mui/system'
import {Suspense} from 'react'

import {useMoveFile} from '../../api/mutations'
import {OpenIcon} from '../../components/misc/icons'
import {FilesTreeInner} from '../../components/page/FilesTree'
import FilesTreeProvider from '../../components/page/FilesTreeProvider'
import useFilesTree from '../../components/page/useFilesTree'
import {DirectoryResponseWithName, FileResponseWithName} from './ProjectFiles'

type UploadFileRow = DirectoryResponseWithName & FileResponseWithName
type Props = {
  rowToMove: UploadFileRow
  onCancel: () => void
  onClose: () => void
  uploadId: string
}
const InnerDialog = ({rowToMove, onCancel, onClose, uploadId}: Props) => {
  const {selectedFolder} = useFilesTree()
  const moveFileMutation = useMoveFile(uploadId)
  const parentFolderPath =
    rowToMove.path?.split('/').slice(0, -1).join('/') || '/'

  const handleMove = () => {
    moveFileMutation.mutate({
      afterSuccess: onClose,
      filePath: rowToMove.path as string,
      targetFolder: selectedFolder as string,
    })
  }

  return (
    <>
      <DialogContent
        sx={{
          paddingX: 0,
          paddingBottom: 1,
          maxHeight: '100%',
          gap: 0,
        }}
      >
        <Box sx={{paddingX: 3, paddingBottom: 1}}>
          <Typography variant='h2' sx={{marginBottom: 0}}>
            Move file
          </Typography>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              gap: 0.5,
              alignItems: 'center',
            }}
          >
            <DialogContentText sx={{fontSize: 15}}>
              Choose a destination folder for{' '}
            </DialogContentText>
            <Typography fontColor='text.primary' fontWeight='700'>
              {rowToMove.name}
            </Typography>
          </Box>
        </Box>
        <Stack
          sx={{
            flexDirection: 'column',
            gap: 0,
            maxHeight: '100%',
          }}
        >
          <Box
            sx={{
              maxHeight: '55vh',
              overflowY: 'auto',
            }}
          >
            <FilesTreeInner hideHeader width='100%' />
          </Box>
          <Box
            flex={1}
            sx={{
              display: 'flex',
              flexDirection: 'row',
              gap: 1,
              alignItems: 'center',
              paddingX: 3,
              paddingY: 2,
              backgroundColor: 'background.default',
              borderTop: '1px solid',
              borderBottom: '1px solid',
              borderColor: 'divider',
            }}
          >
            {selectedFolder ? (
              <>
                <OpenIcon fontSize='sm' color='primary' />
                <Typography variant='body1' sx={{fontSize: 15}}>
                  Move{' '}
                  <Box
                    component='span'
                    sx={{fontWeight: 700, color: 'text.primary'}}
                  >
                    {rowToMove.name}
                  </Box>{' '}
                  to{' '}
                  <Box
                    component='span'
                    sx={{fontWeight: 700, color: 'primary.main'}}
                  >
                    {selectedFolder}
                  </Box>
                </Typography>
              </>
            ) : (
              <DialogContentText sx={{fontSize: 15}}>
                Select a destination folder above.
              </DialogContentText>
            )}
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>Cancel</Button>
        <Button
          variant='contained'
          onClick={handleMove}
          disabled={!selectedFolder || selectedFolder === parentFolderPath}
        >
          Move File
        </Button>
      </DialogActions>
    </>
  )
}
const ProjectFilesMoveFileDialog = ({
  rowToMove,
  onCancel,
  onClose,
  uploadId,
}: Props) => {
  return (
    <>
      <Dialog
        open
        onClose={onClose}
        maxWidth='sm'
        fullWidth
        slotProps={{
          paper: {
            sx: {
              border: 'none',
            },
          },
        }}
      >
        <Suspense
          fallback={
            <DialogContent>
              <Box
                sx={{
                  width: '100%',
                  minHeight: 160,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CircularProgress />
              </Box>
            </DialogContent>
          }
        >
          <FilesTreeProvider
            projectId={uploadId}
            path={rowToMove.path || ''}
            initialFilePath={rowToMove.path || ''}
            mode='single-folder-select'
          >
            <InnerDialog
              rowToMove={rowToMove}
              onCancel={onCancel}
              onClose={onClose}
              uploadId={uploadId}
            />
          </FilesTreeProvider>
        </Suspense>
      </Dialog>
    </>
  )
}

export default ProjectFilesMoveFileDialog
