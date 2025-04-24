import HDF5FileViewer from './HDF5FileViewer'
import JsonFileViewer from './JsonFileViewer'
import MarkdownFileViewer from './MarkdownFileViewer'
import PdfFileViewer from './PdfFileViewer'
import TextFileViewer from './TextFileViewer'

interface FilePreviewProps {
  file: string
  size: number
  upload_id?: string
}

const hdf5FileExtensions = [
  'h5',
  'hdf',
  'hdf5',
  'nxs',
  'nx',
  'nx5',
  'nexus',
  'cxi',
  'loom',
  'jld2',
  'nc',
  'nc4',
]

export default function FilePreview({file, size, upload_id}: FilePreviewProps) {
  const fileType = file.split('.').pop()
  if (fileType === 'pdf' && size < pdfViewerConfig.maxSizeAutoPreview) {
    return <PdfFileViewer file={file} {...pdfViewerConfig} />
  } else if (
    fileType === 'json' &&
    size < jsonViewerConfig.maxSizeAutoPreview
  ) {
    return <JsonFileViewer file={file} {...jsonViewerConfig} />
  } else if (fileType === 'md') {
    return <MarkdownFileViewer file={file} />
  } else if (fileType && hdf5FileExtensions.includes(fileType) && upload_id) {
    return <HDF5FileViewer file={file} upload_id={upload_id} />
  } else {
    return <TextFileViewer file={file} />
  }
}

const jsonViewerConfig = {
  maxSizeAutoPreview: 10e6,
  width: 'fit-content',
}

const pdfViewerConfig = {
  maxSizeAutoPreview: 10e6,
  maxWidths: 400,
}
