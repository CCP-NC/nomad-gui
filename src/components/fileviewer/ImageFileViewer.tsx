import {Box, Skeleton} from '@mui/material'

import {useFileContentsBlob} from './useFileContents'

export type ImageFileViewerProps = {
  file: string
}

export default function ImageFileViewer({file}: ImageFileViewerProps) {
  const {data: blob, loading} = useFileContentsBlob(file)
  const src = URL.createObjectURL(blob ?? new Blob())
  const alt = 'Image cannot be shown and has no alt text.'

  if (loading)
    return <Skeleton variant='rectangular' width={400} height={225} />

  return (
    <Box sx={{maxWidth: '100%', overflow: 'auto'}}>
      <img src={src} alt={alt} style={{maxWidth: '100%', height: 'auto'}} />
    </Box>
  )
}
