import {Alert, Box} from '@mui/material'
import {useParams} from '@tanstack/react-router'
import {useState} from 'react'

import {drawerWidths} from '../../../constants'
import HDF5FileViewer from '../../fileviewer/HDF5FileViewer'
import {FileSelectOptions} from '../../navigation/useSelect'
import {encodeURIPath} from '../../routing/utils'
import useProps from '../utils/useProps'
import {parseHDF5Reference} from './HDF5Reference.utils'
import Reference, {DynamicReferenceProps, ReferenceProps} from './Reference'
import ReferencePreviewDrawer from './ReferencePreviewDrawer'

export type HDF5ReferenceProps = ReferenceProps

export type DynamicHDF5ReferenceProps = DynamicReferenceProps

export default function HDF5Reference(props: HDF5ReferenceProps) {
  const resolvedProps = useProps<ReferenceProps>(props)
  const {projectId} = useParams({strict: false})
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewValue, setPreviewValue] = useState<string | undefined>()

  const selectOptions = {entity: 'file'} satisfies FileSelectOptions
  const initialPath = `/projects/${projectId}/files`

  const reference = previewValue ?? (resolvedProps.value as string | undefined)
  const parsedReference = parseHDF5Reference(reference)
  const uploadId = parsedReference?.uploadId || projectId
  const isArchiveSource = parsedReference?.source === 'archive'
  const filePageUrl =
    parsedReference && uploadId
      ? isArchiveSource
        ? `/projects/${uploadId}/entries/${encodeURIPath(parsedReference.filePath)}/archive${encodeURIPath(parsedReference.datasetPath)}`
        : `/projects/${uploadId}/files/${encodeURIPath(parsedReference.filePath)}`
      : undefined

  const handleOpen = (
    _event: React.MouseEvent<HTMLElement>,
    textValue?: string,
  ) => {
    setPreviewValue(textValue)
    setPreviewOpen(true)
  }

  const handleClose = () => {
    setPreviewOpen(false)
    setPreviewValue(undefined)
  }

  return (
    <>
      <Reference
        {...props}
        selectOptions={selectOptions}
        initialPath={initialPath}
        openHref={filePageUrl}
        onOpen={handleOpen}
      />
      <ReferencePreviewDrawer
        open={previewOpen}
        onClose={handleClose}
        entity='file'
        title={reference || 'Referenced HDF5 dataset'}
        fullPageUrl={filePageUrl}
        width={drawerWidths.wide}
      >
        {parsedReference && uploadId ? (
          <Box
            data-testid='hdf5-reference-preview'
            sx={{height: '100%', minHeight: 480}}
          >
            <HDF5FileViewer
              file={`raw/${parsedReference.filePath}`}
              projectId={uploadId}
              source={parsedReference.source}
              initialPath={parsedReference.datasetPath}
              sidebarOpen
            />
          </Box>
        ) : (
          <Alert severity='warning'>
            {reference
              ? `"${reference}" is not a valid HDF5 reference. Expected the form file.h5#/path/to/dataset.`
              : 'There is no HDF5 dataset to preview.'}
          </Alert>
        )}
      </ReferencePreviewDrawer>
    </>
  )
}
