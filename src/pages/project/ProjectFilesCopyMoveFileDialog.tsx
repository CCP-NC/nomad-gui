import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  TextField,
  Typography,
} from '@mui/material'
import {Box, Stack} from '@mui/system'
import {Suspense, useState} from 'react'

import {type CopyMoveMode, useCopyOrMoveFile} from '../../api/mutations'
import {OpenIcon} from '../../components/misc/icons'
import {FilesTreeInner} from '../../components/page/FilesTree'
import FilesTreeProvider from '../../components/page/FilesTreeProvider'
import useFilesTree from '../../components/page/useFilesTree'
import {getParentFolderPath, validateFilePath} from '../../utils/filePaths'
import {DirectoryResponseWithName, FileResponseWithName} from './ProjectFiles'

export type UploadFileRow = DirectoryResponseWithName & FileResponseWithName
export type Props = {
  mode: CopyMoveMode
  rowToMove: UploadFileRow
  onCancel: () => void
  onClose: () => void
  uploadId: string
}

const InnerDialog = ({mode, rowToMove, onCancel, onClose, uploadId}: Props) => {
  const isCopy = mode === 'copy'
  const {selectedFolder} = useFilesTree()
  const copyOrMoveFileMutation = useCopyOrMoveFile(uploadId)
  const [newFileName, setNewFileName] = useState(rowToMove.name)
  const parentFolderPath = getParentFolderPath(rowToMove.path, '/')
  const {value: trimmedFileName, error: fileNameError} =
    validateFilePath(newFileName)

  const isUnchangedLocation =
    selectedFolder === parentFolderPath && trimmedFileName === rowToMove.name

  const isActionDisabled =
    copyOrMoveFileMutation.isPending ||
    (isCopy
      ? !selectedFolder || !!fileNameError || isUnchangedLocation
      : !selectedFolder || selectedFolder === parentFolderPath)

  const handleConfirm = () => {
    copyOrMoveFileMutation.mutate({
      mode,
      afterSuccess: onClose,
      filePath: rowToMove.path as string,
      targetFolder: selectedFolder as string,
      ...(isCopy ? {newFileName: trimmedFileName} : {}),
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
            {isCopy ? 'Copy file' : 'Move file'}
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

          {isCopy && (
            <TextField
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isActionDisabled) {
                  handleConfirm()
                }
              }}
              fullWidth
              placeholder='New file name'
              error={!!fileNameError}
              helperText={fileNameError || undefined}
              sx={{marginTop: 1}}
              autoFocus
            />
          )}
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
                  {isCopy ? 'Copy' : 'Move'}{' '}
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
                  {isCopy && (
                    <>
                      {' '}
                      as{' '}
                      <Box
                        component='span'
                        sx={{fontWeight: 700, color: 'text.primary'}}
                      >
                        {trimmedFileName}
                      </Box>
                    </>
                  )}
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
          onClick={handleConfirm}
          disabled={isActionDisabled}
        >
          {isCopy ? 'Copy File' : 'Move File'}
        </Button>
      </DialogActions>
    </>
  )
}

const ProjectFilesCopyMoveFileDialog = ({
  mode,
  rowToMove,
  onCancel,
  onClose,
  uploadId,
}: Props) => {
  const parentFolderPath = getParentFolderPath(rowToMove.path, '/')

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
            initialSelectedFolder={mode === 'copy' ? parentFolderPath : undefined}
            mode='single-folder-select'
          >
            <InnerDialog
              mode={mode}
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

export default ProjectFilesCopyMoveFileDialog
