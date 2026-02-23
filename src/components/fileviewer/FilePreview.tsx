import HDF5FileViewer from './HDF5FileViewer'
import ImageFileViewer from './ImageFileViewer'
import JsonFileViewer from './JsonFileViewer'
import JupyterFileViewer from './JupyterFileViewer'
import MarkdownFileViewer from './MarkdownFileViewer'
import PdfFileViewer from './PdfFileViewer'
import TextFileViewer from './TextFileViewer'

interface FilePreviewProps {
  /* Path to the file, relative to root of the project. */
  file: string
  /* Size of the file in bytes. */
  size: number
  /* Project ID, used by the HDF5 file viewer. */
  projectId?: string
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

const imageFileExtensions = [
  'bmp',
  'gif',
  'jpeg',
  'jpg',
  'png',
  'svg',
  'tiff',
  'webp',
]

const jupyterFileExtensions = ['ipynb']

export default function FilePreview({file, size, projectId}: FilePreviewProps) {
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
  } else if (fileType && imageFileExtensions.includes(fileType)) {
    return <ImageFileViewer file={file} />
  } else if (fileType && hdf5FileExtensions.includes(fileType) && projectId) {
    return <HDF5FileViewer file={file} projectId={projectId} />
  } else if (fileType && jupyterFileExtensions.includes(fileType)) {
    return <JupyterFileViewer file={file} />
  } else {
    return <TextFileViewer file={file} />
  }
}

const jsonViewerConfig = {
  maxSizeAutoPreview: 10e6,
  width: 'fit-content',
  defaultInspectDepth: 2,
}

const pdfViewerConfig = {
  maxSizeAutoPreview: 10e6,
  maxWidths: 400,
}
