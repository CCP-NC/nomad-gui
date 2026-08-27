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
import {useParams} from '@tanstack/react-router'
import {Suspense} from 'react'

import {type CopyMoveMode} from '../../api/mutations'
import {OpenIcon} from '../../components/misc/icons'
import {FilesTreeInner} from '../../components/page/FilesTree'
import FilesTreeProvider from '../../components/page/FilesTreeProvider'
import {getParentFolderPath, getRowPath} from '../../utils/filePaths'
import {DirectoryResponseWithName, FileResponseWithName} from './ProjectFiles'
import {useCopyMoveFileDialogController} from './useCopyMoveFileDialogController'

export type UploadFileRow = DirectoryResponseWithName & FileResponseWithName
export type Props = {
  mode: CopyMoveMode
  rowToMove: UploadFileRow
  onCancel: () => void
  onClose: () => void
  uploadId: string
}
type InnerDialogProps = Props & {
  // The full path of `rowToMove`, relative to the raw folder. Resolved by the
  // parent component, since directory rows don't carry a `path` of their own
  // (see `getRowPath`).
  sourcePath: string
}

const InnerDialog = ({
  mode,
  rowToMove,
  sourcePath,
  onCancel,
  onClose,
  uploadId,
}: InnerDialogProps) => {
  const {
    isCopy,
    isFolder,
    entityLabel,
    selectedFolder,
    newFileName,
    setNewFileName,
    trimmedFileName,
    fileNameError,
    isActionDisabled,
    handleConfirm,
  } = useCopyMoveFileDialogController({
    mode,
    rowToMove,
    sourcePath,
    onClose,
    uploadId,
  })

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
            {isCopy ? 'Copy' : 'Move'} {entityLabel}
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
          {isCopy ? 'Copy' : 'Move'} {isFolder ? 'Folder' : 'File'}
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
  // Directory rows don't carry a `path` (see `getRowPath`), so it has to be
  // reconstructed from the folder currently being browsed.
  const {_splat} = useParams({strict: false})
  const sourcePath = getRowPath(rowToMove, _splat || '')
  const parentFolderPath = getParentFolderPath(sourcePath, '/')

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
            path={sourcePath}
            initialFilePath={sourcePath}
            initialSelectedFolder={
              mode === 'copy' ? parentFolderPath : undefined
            }
            mode='single-folder-select'
          >
            <InnerDialog
              mode={mode}
              rowToMove={rowToMove}
              sourcePath={sourcePath}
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
