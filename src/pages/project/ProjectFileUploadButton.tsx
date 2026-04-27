import {ButtonGroupProps, styled} from '@mui/material'
import {useCallback, useState} from 'react'

import {useFileUpload} from '../../api/mutations'
import SplitButton from '../../components/misc/SplitButton'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import UploadDialog from '../../components/upload/UploadDialog'
import {isOverwriteConflictError} from '../../components/upload/uploadErrors'
import {PlaceholderDialog} from '../../utils/PlaceholderAction'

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
  rawFileUrl: string
  disabled?: boolean
  onSuccess?: () => void
}

export default function ProjectFileUploadButton({
  projectId,
  rawFileUrl,
  disabled,
  onSuccess,
  ...buttonProps
}: ProjectFileUploadButtonProps) {
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [pendingFiles, setPendingFiles] = useState<FileList | File[] | null>(
    null,
  )
  const [overwriteFileName, setOverwriteFileName] = useState<string | null>(
    null,
  )
  const [placeholderDescription, setPlaceholderDescription] = useState<
    string | null
  >(null)
  const {showSnackbar} = useSnackbar()
  const {mutateAsync: uploadFiles} = useFileUpload(projectId, rawFileUrl)

  const handleFileUpload = useCallback(
    async (files: FileList | File[] | null, overwrite = false) => {
      if (!files) throw Error('No files found for file upload.')
      setUploadProgress(0)
      try {
        await uploadFiles({
          files,
          overwriteIfExists: overwrite,
          onUploadProgress: (progressEvent) => {
            if (!progressEvent.total) return
            setUploadProgress(
              (progressEvent.loaded * 100) / progressEvent.total,
            )
          },
        })
        onSuccess?.()
        setUploadProgress(100)
        setPendingFiles(null)
        setOverwriteFileName(null)
      } catch (error) {
        if (isOverwriteConflictError(error)) {
          setPendingFiles(files)
          setOverwriteFileName(Array.from(files)[0]?.name || '')
        } else {
          showSnackbar((error as Error).message, {variant: 'error'})
        }
      } finally {
        setUploadProgress(null)
      }
    },
    [uploadFiles, onSuccess, showSnackbar],
  )

  const handleClickUploadFiles = useCallback(() => {
    setPlaceholderDescription(`
      This will explain how to upload and create files through the API.`)
  }, [])

  const handleClosePlaceholderDialog = useCallback(() => {
    setPlaceholderDescription(null)
  }, [])

  return (
    <>
      <UploadDialog
        progress={uploadProgress}
        overwriteFileName={overwriteFileName}
        onConfirmOverwrite={() =>
          pendingFiles && void handleFileUpload(pendingFiles, true)
        }
        onCancelOverwrite={() => {
          setPendingFiles(null)
          setOverwriteFileName(null)
        }}
      />
      <SplitButton
        disabled={disabled}
        variant={'contained' as unknown as 'contained'}
        color={'primary' as unknown as 'primary'}
        {...buttonProps}
        buttons={[
          {
            component: 'label',
            children: [
              'Upload files',
              <VisuallyHiddenInput
                key='projectKey'
                type='file'
                onChange={(event) => handleFileUpload(event.target.files)}
                multiple
              />,
            ],
          },
          {
            children: 'Upload via API',
            onClick: handleClickUploadFiles,
          },
        ]}
      />
      {placeholderDescription && (
        <PlaceholderDialog
          description={placeholderDescription}
          open
          onClose={handleClosePlaceholderDialog}
        />
      )}
    </>
  )
}
