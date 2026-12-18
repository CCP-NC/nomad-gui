import {
  Box,
  Button,
  ButtonGroupProps,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link,
  Typography,
  styled,
} from '@mui/material'
import {Link as RouterLink} from '@tanstack/react-router'
import {useRef, useState} from 'react'

import {useFileUpload} from '../../api/mutations'
import CodeBlock from '../../components/misc/CodeBlock'
import SplitButton from '../../components/misc/SplitButton'
import {CopyIcon} from '../../components/misc/icons'
import {useProjectAutoReprocess} from '../../components/project/useProjectAutoReprocess'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import UploadDialog from '../../components/upload/UploadDialog'
import {isOverwriteConflictError} from '../../components/upload/uploadErrors'
import {ENV} from '../../utils/env'
import {dispatchNmrFilesUploaded} from './NmrMetadataDialog'

// cf. https://mui.com/material-ui/react-button/#file-upload
const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
})

interface ProjectFileUploadButtonProps extends ButtonGroupProps {
  projectId: string
  targetPath: string
  disabled?: boolean
  onSuccess?: () => void
}

export default function ProjectFileUploadButton({
  projectId,
  targetPath,
  disabled,
  onSuccess,
  ...buttonProps
}: ProjectFileUploadButtonProps) {
  const apiBaseUrl = (ENV.API_URL || '').replace(/\/+$/, '')
  const uploadEndpoint = `${apiBaseUrl}/uploads/${projectId}/raw/${targetPath.replace(
    /^\/+/,
    '',
  )}`
  const curlCommand = `curl --progress-bar -X PUT \\
  -H "Authorization: Bearer $NOMAD_PAT" \\
  -H "Accept: application/json" \\
  -F "file=@<local_file>" \\
  "${uploadEndpoint}"`

  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [pendingFiles, setPendingFiles] = useState<FileList | File[] | null>(
    null,
  )
  const [overwriteFileNames, setOverwriteFileNames] = useState<string[] | null>(
    null,
  )
  const [isUploadViaApiDialogOpen, setIsUploadViaApiDialogOpen] =
    useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const {showSnackbar} = useSnackbar()
  const {mutateAsync: uploadFiles} = useFileUpload(projectId)
  const [autoReprocessEnabled] = useProjectAutoReprocess()

  const handleFileUpload = async (
    files: FileList | File[] | null,
    overwrite = false,
  ) => {
    if (!files) throw Error('No files found for file upload.')
    setUploadProgress(0)
    try {
      await uploadFiles({
        targetPath,
        files,
        overwriteIfExists: overwrite,
        triggerProcessing: autoReprocessEnabled,
        onUploadProgress: (progressEvent) => {
          if (!progressEvent.total) return
          setUploadProgress((progressEvent.loaded * 100) / progressEvent.total)
        },
      })
      onSuccess?.()
      setUploadProgress(100)
      setPendingFiles(null)
      setOverwriteFileNames(null)
      const uploadedMagres = Array.from(files)
        .filter((f) => f.name.toLowerCase().endsWith('.magres'))
        .map((f) => {
          const cleanTarget = targetPath.replace(/^\/+|\/+$/g, '')
          return cleanTarget ? `${cleanTarget}/${f.name}` : f.name
        })
      if (uploadedMagres.length > 0) {
        dispatchNmrFilesUploaded(projectId, uploadedMagres)
      }
    } catch (error) {
      if (isOverwriteConflictError(error)) {
        setPendingFiles(files)
        setOverwriteFileNames(Array.from(files).map((f) => f.name))
      } else {
        showSnackbar((error as Error).message, {variant: 'error'})
      }
    } finally {
      setUploadProgress(null)
    }
  }

  const handleClickUploadFiles = () => {
    setIsUploadViaApiDialogOpen(true)
  }

  const handleCloseUploadViaApiDialog = () => {
    setIsUploadViaApiDialogOpen(false)
  }

  const handleClickUploadFilesPicker = () => {
    fileInputRef.current?.click()
  }

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(curlCommand)
    } catch {
      showSnackbar('Failed to copy cURL command', {variant: 'error'})
    }
  }

  return (
    <>
      <UploadDialog
        dirProgress={uploadProgress}
        overwriteFileNames={overwriteFileNames}
        onConfirmOverwrite={() =>
          pendingFiles && void handleFileUpload(pendingFiles, true)
        }
        onCancelOverwrite={() => {
          setPendingFiles(null)
          setOverwriteFileNames(null)
        }}
      />
      <SplitButton
        menuButtonLabel='Upload options'
        disabled={disabled}
        keepSelectionOnItemClick={false}
        variant={'contained' as unknown as 'contained'}
        color={'primary' as unknown as 'primary'}
        {...buttonProps}
        buttons={[
          {
            children: 'Upload files',
            onClick: handleClickUploadFilesPicker,
          },
          {
            children: 'Upload via API',
            onClick: handleClickUploadFiles,
          },
        ]}
      />
      <VisuallyHiddenInput
        ref={fileInputRef}
        key='projectKey'
        type='file'
        aria-hidden='true'
        tabIndex={-1}
        onChange={(event) => handleFileUpload(event.target.files)}
        multiple
      />
      <Dialog
        open={isUploadViaApiDialogOpen}
        onClose={handleCloseUploadViaApiDialog}
        maxWidth='md'
        fullWidth
      >
        <DialogTitle>Upload via API</DialogTitle>
        <DialogContent>
          <Typography sx={{mb: 2}}>
            Use a Personal Access Token (PAT) with at least the{' '}
            <Box
              component='code'
              sx={{
                fontFamily: 'monospace',
                bgcolor: 'action.hover',
                px: 0.6,
                py: 0.2,
                borderRadius: 0.75,
              }}
            >
              uploads:write
            </Box>{' '}
            scope from the{' '}
            <Link
              component={RouterLink}
              to='/settings/tokens'
              onClick={handleCloseUploadViaApiDialog}
            >
              token management page
            </Link>
            .
          </Typography>
          <Typography sx={{mb: 1}}>Example cURL command:</Typography>
          <CodeBlock code={curlCommand} />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseUploadViaApiDialog}>Close</Button>
          <Button
            startIcon={<CopyIcon />}
            onClick={() => void handleCopyCommand()}
          >
            Copy command
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
