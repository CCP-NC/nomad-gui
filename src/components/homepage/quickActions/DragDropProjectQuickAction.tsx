import {useNavigate} from '@tanstack/react-router'
import {useCallback, useRef, useState} from 'react'
import {useDropzone} from 'react-dropzone'

import {useCreateProject} from '../../../api/mutations'
import {useUploadLimit} from '../../../hooks/useUploadLimit'
import {FileUploadOutlinedIcon} from '../../misc/icons'
import {useSnackbar} from '../../snackbar/useSnackbar'
import DropZone from '../../upload/DropZone'
import UploadLimitExceededDialog from '../../upload/UploadLimitExceededDialog'
import {isUploadLimitExceededError} from '../../upload/uploadErrors'
import QuickActionCard from './QuickActionCard'

export default function DragDropProjectQuickAction() {
  const navigate = useNavigate()
  const {showError} = useSnackbar()
  const {isAtLimit} = useUploadLimit()

  const [busy, setBusy] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [isLimitExceededOpen, setIsLimitExceededOpen] = useState(false)
  const busyRef = useRef(false)

  const {mutateAsync: createProject} = useCreateProject()

  const handleDrop = useCallback(
    async (files: File[]) => {
      if (busyRef.current || files.length === 0) return

      if (isAtLimit) {
        setIsLimitExceededOpen(true)
        return
      }

      busyRef.current = true
      setBusy(true)
      setUploadProgress(0)

      try {
        const created = await createProject({
          files,
          onUploadProgress: (progressEvent) => {
            if (!progressEvent.total) return
            setUploadProgress(
              (progressEvent.loaded * 100) / progressEvent.total,
            )
          },
        })
        const uploadId = created.upload_id
        if (typeof uploadId !== 'string') {
          showError(new Error('Could not create a new project.'))
        } else {
          setUploadProgress(null)
          navigate({to: `/projects/${uploadId}`})
        }
      } catch (error) {
        // useCreateProject's onError already shows a snackbar for any error
        // other than the upload limit, so only handle that case here.
        if (isUploadLimitExceededError(error)) {
          setIsLimitExceededOpen(true)
        }
      }

      busyRef.current = false
      setBusy(false)
      setUploadProgress(null)
    },
    [createProject, isAtLimit, navigate, showError],
  )

  const {getRootProps, getInputProps, isDragActive, open} = useDropzone({
    onDrop: handleDrop,
    noClick: true,
    noKeyboard: true,
    disabled: busy,
  })

  return (
    <>
      <DropZone
        rootProps={getRootProps()}
        inputProps={getInputProps()}
        isDragActive={isDragActive}
      >
        <input {...getInputProps()} />
        <QuickActionCard
          dashed
          icon={<FileUploadOutlinedIcon />}
          label={busy ? 'Creating project…' : 'Drag & drop to start a project'}
          onClick={open}
          disabled={busy}
          progress={
            busy ? (uploadProgress !== null ? uploadProgress : true) : undefined
          }
        />
      </DropZone>
      <UploadLimitExceededDialog
        open={isLimitExceededOpen}
        onClose={() => setIsLimitExceededOpen(false)}
      />
    </>
  )
}
