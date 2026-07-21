import {Box, CircularProgress, IconButton} from '@mui/material'
import {useParams} from '@tanstack/react-router'
import {useCallback, useState} from 'react'
import {useDropzone} from 'react-dropzone'

import {useFileUpload} from '../../../api/mutations'
import useEntry from '../../../pages/entry/EntryContext'
import FilePreview from '../../fileviewer/FilePreview'
import {FileOpenIcon, ManageIcon} from '../../misc/icons'
import {FileSelectOptions} from '../../navigation/useSelect'
import PageDrawer from '../../page/PageDrawer'
import SelectFileFromProjectDialog from '../../project/SelectFileFromProjectDialog'
import {useProjectAutoReprocess} from '../../project/useProjectAutoReprocess'
import OpenFullPageLink from '../../routing/OpenFullPageLink'
import {encodeURIPath, getRawFileUrl} from '../../routing/utils'
import {useSnackbar} from '../../snackbar/useSnackbar'
import DropZone from '../../upload/DropZone'
import UploadDialog from '../../upload/UploadDialog'
import {isOverwriteConflictError} from '../../upload/uploadErrors'
import useProps from '../utils/useProps'
import Reference, {DynamicReferenceProps, ReferenceProps} from './Reference'

export type FileReferenceProps = ReferenceProps &
  Omit<FileSelectOptions, 'entity'>

export type DynamicFileReferenceProps = DynamicReferenceProps &
  Omit<FileSelectOptions, 'entity'>

/**
 * A primitive for displaying and editing references to files.
 */
export default function FileReference({
  filePattern,
  ...referenceProps
}: FileReferenceProps) {
  const resolvedReferenceProps = useProps<ReferenceProps>(referenceProps)
  const {projectId} = useParams({strict: false})
  const {index} = useEntry()
  const [previewOpen, setPreviewOpen] = useState(false)
  const [selectFileDialogOpen, setSelectFileDialogOpen] = useState(false)
  const [previewValue, setPreviewValue] = useState<string | undefined>()
  const {showSnackbar} = useSnackbar()
  const fullWidth = resolvedReferenceProps.fullWidth ?? true

  const [batchProgress, setUploadProgress] = useState<number | null>(null)
  const [pendingFiles, setPendingFiles] = useState<File[] | null>(null)
  const [showOverwriteDialog, setShowOverwriteDialog] = useState(false)

  const selectOptions = {
    entity: 'file',
    filePattern,
  } satisfies FileSelectOptions

  // TODO: Directory path should be somehow resolved
  const directoryPath = ''
  const initialPath = `/projects/${projectId}/files/${directoryPath}`.replace(
    /\/$/,
    '',
  )

  const mainfilePath = index?.entry?.mainfile_path
  const mainfileDir = mainfilePath?.split('/').slice(0, -1).join('/') || ''
  const targetPath = encodeURIPath(mainfileDir)
  const [autoReprocessEnabled] = useProjectAutoReprocess()

  const {mutateAsync: uploadFiles} = useFileUpload(projectId || '')

  const handleUpload = useCallback(
    async (files: File[], overwrite = false) => {
      if (!files.length || !projectId) return

      const file = files[0]
      setUploadProgress(0)
      try {
        await uploadFiles({
          targetPath: targetPath,
          files: [file],
          overwriteIfExists: overwrite,
          triggerProcessing: autoReprocessEnabled,
          onUploadProgress: (progressEvent) => {
            if (!progressEvent.total) return
            setUploadProgress(
              (progressEvent.loaded * 100) / progressEvent.total,
            )
          },
        })
        setUploadProgress(100)
        resolvedReferenceProps.onChange?.(file.name)
        setShowOverwriteDialog(false)
        setPendingFiles(null)
      } catch (error) {
        if (isOverwriteConflictError(error)) {
          setPendingFiles(files)
          setShowOverwriteDialog(true)
        } else {
          showSnackbar((error as Error).message, {variant: 'error'})
        }
      } finally {
        setUploadProgress(null)
      }
    },
    [
      projectId,
      uploadFiles,
      resolvedReferenceProps,
      showSnackbar,
      autoReprocessEnabled,
      targetPath,
    ],
  )

  const handleDrop = useCallback(
    (files: File[]) => {
      void handleUpload(files)
    },
    [handleUpload],
  )

  const {getRootProps, getInputProps, isDragActive, open} = useDropzone({
    onDrop: handleDrop,
    noClick: true,
    disabled: !resolvedReferenceProps.editable,
  })

  const fieldActions = resolvedReferenceProps.editable && (
    <>
      <IconButton
        size='small'
        title='Select a file from the project'
        onClick={() => setSelectFileDialogOpen(true)}
      >
        <FileOpenIcon />
      </IconButton>

      <IconButton
        size='small'
        onClick={open}
        title='Upload file (click or drop file)'
      >
        <ManageIcon />
      </IconButton>
    </>
  )

  const handleOpen = useCallback(
    (event: React.MouseEvent<HTMLElement>, textValue?: string) => {
      setPreviewValue(textValue)
      setPreviewOpen(true)
    },
    [],
  )

  const handleClose = useCallback(() => {
    setPreviewOpen(false)
  }, [])

  const fileValue =
    previewValue || (resolvedReferenceProps.value as string) || ''

  // Clean value by removing leading slashes effectively so getRawFileUrl evaluates correctly
  const cleanValue = fileValue.replace(/^\/+/, '')
  const rawPreviewUrlCombined = cleanValue ? getRawFileUrl(cleanValue) : ''
  const fileUrl = rawPreviewUrlCombined
    ? `/uploads/${projectId}/${rawPreviewUrlCombined}`
    : ''

  return (
    <DropZone
      rootProps={getRootProps()}
      inputProps={getInputProps()}
      isDragActive={isDragActive}
      sx={{width: fullWidth ? '100%' : 'auto'}}
    >
      {batchProgress !== null && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'action.disabledBackground',
            zIndex: 11,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <CircularProgress variant='determinate' value={batchProgress} />
        </Box>
      )}
      <Reference
        {...referenceProps}
        fullWidth={fullWidth}
        selectOptions={selectOptions}
        initialPath={initialPath}
        onOpen={handleOpen}
        actions={fieldActions}
      />
      {projectId && (
        <SelectFileFromProjectDialog
          open={selectFileDialogOpen}
          setOpen={setSelectFileDialogOpen}
          initialFilePath={resolvedReferenceProps.value as string}
          projectId={projectId}
          onAccept={(filePath) => {
            resolvedReferenceProps.onChange?.(filePath)
          }}
        />
      )}
      <PageDrawer
        open={previewOpen}
        onClose={handleClose}
        title={fileValue || 'File Preview'}
        width={800}
        headerActions={
          projectId &&
          cleanValue && (
            <OpenFullPageLink
              to={`/projects/${projectId}/files/${cleanValue.split('/').map(encodeURIComponent).join('/')}`}
            />
          )
        }
      >
        {fileValue && fileUrl && projectId && (
          <FilePreview file={fileUrl} projectId={projectId} size={-1} />
        )}
      </PageDrawer>
      <UploadDialog
        batchProgress={batchProgress ?? null}
        overwriteFileNames={
          showOverwriteDialog ? pendingFiles?.map((f) => f.name) : null
        }
        onConfirmOverwrite={() =>
          pendingFiles && void handleUpload(pendingFiles, true)
        }
        onCancelOverwrite={() => {
          setShowOverwriteDialog(false)
          setPendingFiles(null)
        }}
      />
    </DropZone>
  )
}
