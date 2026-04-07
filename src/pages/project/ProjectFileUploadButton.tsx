import {styled} from '@mui/material'
import {useCallback, useState} from 'react'

import {useFileUpload} from '../../api/mutations'
import SplitButton from '../../components/misc/SplitButton'
import {PlaceholderDialog} from '../../utils/PlaceholderAction'
import UploadProgressDialog from './UploadProgressDialog'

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

type ProjectFileUploadButtonProps = {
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
}: ProjectFileUploadButtonProps) {
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [placeholderDescription, setPlaceholderDescription] = useState<
    string | null
  >(null)
  const {mutateAsync: uploadFiles} = useFileUpload(projectId, rawFileUrl)

  const handleFileUpload = useCallback(
    async (files: FileList | File[] | null) => {
      if (!files) throw Error('No files found for file upload.')
      setUploadProgress(0)
      try {
        await uploadFiles({
          files,
          onUploadProgress: (progressEvent) => {
            if (!progressEvent.total) return
            setUploadProgress(
              (progressEvent.loaded * 100) / progressEvent.total,
            )
          },
        })
        onSuccess?.()
        setUploadProgress(100)
      } finally {
        setUploadProgress(null)
      }
    },
    [uploadFiles, onSuccess],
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
      <UploadProgressDialog progress={uploadProgress} />
      <SplitButton
        disabled={disabled}
        variant={'contained' as unknown as 'contained'}
        color={'primary' as unknown as 'primary'}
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
