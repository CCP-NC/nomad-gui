import {useParams} from '@tanstack/react-router'
import {useCallback, useState} from 'react'

import FilePreview from '../../fileviewer/FilePreview'
import {FileSelectOptions} from '../../navigation/useSelect'
import PageDrawer from '../../page/PageDrawer'
import OpenFullPageLink from '../../routing/OpenFullPageLink'
import {getRawFileUrl} from '../../routing/utils'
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
  const {projectId} = useParams({strict: false})
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewValue, setPreviewValue] = useState<string | undefined>()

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

  const fileValue = previewValue || (referenceProps.value as string) || ''

  // Clean value by removing leading slashes effectively so getRawFileUrl evaluates correctly
  const cleanValue = fileValue.replace(/^\/+/, '')
  const rawFileUrl = cleanValue ? getRawFileUrl(cleanValue) : ''
  const fileUrl = rawFileUrl ? `/uploads/${projectId}/${rawFileUrl}` : ''

  return (
    <>
      <Reference
        {...referenceProps}
        selectOptions={selectOptions}
        initialPath={initialPath}
        onOpen={handleOpen}
      />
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
    </>
  )
}
