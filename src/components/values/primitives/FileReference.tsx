import {Box, CircularProgress, IconButton} from '@mui/material'
import {useParams} from '@tanstack/react-router'
import {useMemo, useState} from 'react'
import {useDropzone} from 'react-dropzone'

import {useFileUpload} from '../../../api/mutations'
import useEntry from '../../../pages/entry/EntryContext'
import {getParentFolderPath} from '../../../utils/filePaths'
import FilePreview from '../../fileviewer/FilePreview'
import {FileOpenIcon, ManageIcon} from '../../misc/icons'
import {FileSelectOptions} from '../../navigation/useSelect'
import SelectFileFromProjectDialog from '../../project/SelectFileFromProjectDialog'
import {useProjectAutoReprocess} from '../../project/useProjectAutoReprocess'
import {encodeURIPath, getRawFileUrl} from '../../routing/utils'
import {useSnackbar} from '../../snackbar/useSnackbar'
import DropZone from '../../upload/DropZone'
import UploadDialog from '../../upload/UploadDialog'
import {isOverwriteConflictError} from '../../upload/uploadErrors'
import useProps from '../utils/useProps'
import Reference, {DynamicReferenceProps, ReferenceProps} from './Reference'
import ReferencePreviewDrawer from './ReferencePreviewDrawer'

export type FileReferenceProps = ReferenceProps &
  Omit<FileSelectOptions, 'entity'> & {
    /** Set by list containers to replace this item with multiple values. */
    onChangeMultiple?: (values: string[]) => void
  }

export type DynamicFileReferenceProps = DynamicReferenceProps &
  Omit<FileSelectOptions, 'entity'>

/**
 * A primitive for displaying and editing references to files.
 */
export default function FileReference({
  filePattern,
  ...referenceProps
}: FileReferenceProps) {
  const resolvedReferenceProps = useProps<FileReferenceProps>(referenceProps)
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
  const mainfileDir = getParentFolderPath(mainfilePath)
  const targetPath = encodeURIPath(mainfileDir)
  const [autoReprocessEnabled] = useProjectAutoReprocess()

  const {mutateAsync: uploadFiles} = useFileUpload(projectId || '')

  const onChangeMultiple = resolvedReferenceProps.onChangeMultiple
  const allowMultiple = !!onChangeMultiple

  const handleUpload = async (files: File[], overwrite = false) => {
    if (!files.length || !projectId) return

    const uploadedFiles = allowMultiple ? files : files.slice(0, 1)
    setUploadProgress(0)
    try {
      await uploadFiles({
        targetPath: targetPath,
        files: uploadedFiles,
        overwriteIfExists: overwrite,
        triggerProcessing: autoReprocessEnabled,
        onUploadProgress: (progressEvent) => {
          if (!progressEvent.total) return
          setUploadProgress((progressEvent.loaded * 100) / progressEvent.total)
        },
      })
      setUploadProgress(100)
      if (onChangeMultiple && uploadedFiles.length > 1) {
        onChangeMultiple(uploadedFiles.map((file) => file.name))
      } else {
        resolvedReferenceProps.onChange?.(uploadedFiles[0].name)
      }
      setShowOverwriteDialog(false)
      setPendingFiles(null)
    } catch (error) {
      if (isOverwriteConflictError(error)) {
        setPendingFiles(files)
        setShowOverwriteDialog(true)
      } else {
        showSnackbar((error as Error).message, {variant: 'error'})
      }
    }
    setUploadProgress(null)
  }

  const handleDrop = (files: File[]) => {
    void handleUpload(files)
  }

  const {getRootProps, getInputProps, isDragActive, open} = useDropzone({
    onDrop: handleDrop,
    noClick: true,
    multiple: allowMultiple,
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

  const handleOpen = (
    _event: React.MouseEvent<HTMLElement>,
    textValue?: string,
  ) => {
    setPreviewValue(textValue)
    setPreviewOpen(true)
  }

  const handleClose = () => {
    setPreviewOpen(false)
  }

  const fileValue =
    previewValue || (resolvedReferenceProps.value as string) || ''

  // Clean value by removing leading slashes effectively so getRawFileUrl evaluates correctly
  const cleanValue = fileValue.replace(/^\/+/, '')
  const rawPreviewUrlCombined = cleanValue ? getRawFileUrl(cleanValue) : ''
  const fileUrl = rawPreviewUrlCombined
    ? `/uploads/${projectId}/${rawPreviewUrlCombined}`
    : ''

  const onChange = resolvedReferenceProps.onChange
  const referenceValue = resolvedReferenceProps.value as string
  // Kept referentially stable so that re-renders triggered by the
  // surrounding DropZone (e.g. its internal focus/blur state, which
  // changes whenever something inside this select-file dialog receives
  // focus) don't recreate this element. Recreating it would remount
  // FilesTreeProvider inside the dialog, which resets the tree's
  // expansion/selection state and detaches the DOM node mid-click,
  // silently swallowing every click on the dialog's file tree.
  const selectFileDialog = useMemo(
    () =>
      projectId && (
        <SelectFileFromProjectDialog
          open={selectFileDialogOpen}
          setOpen={setSelectFileDialogOpen}
          initialFilePath={referenceValue}
          projectId={projectId}
          multiple={allowMultiple}
          onAccept={(filePaths) => {
            if (onChangeMultiple && filePaths.length > 1) {
              onChangeMultiple(filePaths)
            } else {
              onChange?.(filePaths[0])
            }
          }}
        />
      ),
    [
      selectFileDialogOpen,
      projectId,
      referenceValue,
      onChange,
      onChangeMultiple,
      allowMultiple,
    ],
  )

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
      {selectFileDialog}
      <ReferencePreviewDrawer
        open={previewOpen}
        onClose={handleClose}
        entity='file'
        title={fileValue || 'Referenced file'}
        fullPageUrl={
          projectId && cleanValue
            ? `/projects/${projectId}/files/${cleanValue.split('/').map(encodeURIComponent).join('/')}`
            : undefined
        }
      >
        {fileValue && fileUrl && projectId && (
          <FilePreview file={fileUrl} projectId={projectId} size={-1} />
        )}
      </ReferencePreviewDrawer>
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
