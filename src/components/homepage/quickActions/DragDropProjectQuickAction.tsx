import {useNavigate} from '@tanstack/react-router'
import {useCallback, useRef, useState} from 'react'
import {useDropzone} from 'react-dropzone'

import {useCreateProject} from '../../../api/mutations'
import {FileUploadOutlinedIcon} from '../../misc/icons'
import DropZone from '../../upload/DropZone'
import QuickActionCard from './QuickActionCard'

export default function DragDropProjectQuickAction() {
  const navigate = useNavigate()

  const [busy, setBusy] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const busyRef = useRef(false)

  const {mutateAsync: createProject} = useCreateProject()

  const handleDrop = useCallback(
    async (files: File[]) => {
      if (busyRef.current || files.length === 0) return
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
          throw new Error('Could not create a new project.')
        }
        setUploadProgress(null)

        navigate({to: `/projects/${uploadId}`})
      } finally {
        busyRef.current = false
        setBusy(false)
        setUploadProgress(null)
      }
    },
    [createProject, navigate],
  )

  const {getRootProps, getInputProps, isDragActive, open} = useDropzone({
    onDrop: handleDrop,
    noClick: true,
    noKeyboard: true,
    disabled: busy,
  })

  return (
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
  )
}
