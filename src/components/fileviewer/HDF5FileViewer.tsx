import {App, H5GroveProvider, createAxiosFetcher, type Fetcher} from '@h5web/app'
import '@h5web/app/styles.css'
import {Box, Skeleton} from '@mui/material'
import axios from 'axios'

import './H5Web.css'
import useHDF5FileContents, {HDF5FileContent} from './useHDF5FileContents'

type HDF5FileViewerProps = HDF5FileContent & {
  initialPath?: string
  sidebarOpen?: boolean
}

export default function HDF5FileViewer({
  file,
  projectId,
  source,
  initialPath = '/',
  sidebarOpen = false,
}: HDF5FileViewerProps) {
  const {filepath, loading, getExportURL, exportConfig} = useHDF5FileContents({
    file,
    projectId,
    source,
  })

  if (loading || !exportConfig || !filepath) {
    return <Skeleton height='100%' width='100%' />
  }

  const h5webAxios = axios.create({
    adapter: 'fetch',
    ...exportConfig,
  })

  const fetcher: Fetcher = createAxiosFetcher(h5webAxios)

  return (
    <Box sx={{height: '100%', width: '100%'}}>
      <H5GroveProvider
        url={exportConfig.url}
        filepath={filepath}
        getExportURL={(format, dataset, selection) => () =>
          getExportURL(format, dataset, selection)
        }
        fetcher={fetcher}
      >
        <App
          disableDarkMode // disable intrinsic, we use main.dark-mode
          initialPath={initialPath}
          sidebarOpen={sidebarOpen}
        />
      </H5GroveProvider>
    </Box>
  )
}
