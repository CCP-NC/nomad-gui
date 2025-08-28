import {App, H5GroveProvider} from '@h5web/app'
import '@h5web/app/dist/styles.css'
import {Card, Skeleton} from '@mui/material'

import './H5Web.css'
import useHDF5FileContents, {HDF5FileContent} from './useHDF5FileContents'

type HDF5FileViewerProps = HDF5FileContent & {
  initialPath?: string
  sidebarOpen?: boolean
}

export default function HDF5FileViewer({
  file,
  upload_id,
  source,
  initialPath = '/',
  sidebarOpen = false,
}: HDF5FileViewerProps) {
  const {filepath, loading, getExportURL, exportConfig} = useHDF5FileContents({
    file,
    upload_id,
    source,
  })

  if (loading || !exportConfig || !filepath) {
    return <Skeleton height='100%' width='100%' />
  }

  return (
    <Card sx={{height: '100%', width: '100%'}}>
      <H5GroveProvider
        url={exportConfig.url}
        filepath={filepath}
        getExportURL={(format, dataset, selection) => () =>
          getExportURL(format, dataset, selection)
        }
        axiosConfig={exportConfig}
      >
        <App
          disableDarkMode // disable intrinsic, we use main.dark-mode
          initialPath={initialPath}
          sidebarOpen={sidebarOpen}
        />
      </H5GroveProvider>
    </Card>
  )
}
