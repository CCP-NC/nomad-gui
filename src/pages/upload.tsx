import {Paper, Tab, Tabs} from '@mui/material'
import {Link, Redirect} from 'wouter'
import Page from '../components/Page'
import {useRouteData} from '../hooks/useData'
import {Outlet, Route, useRoute} from '../hooks/useRoute'
import {
  DirectoryRequest,
  EntriesRequest,
  UploadRequest,
} from '../models/requestModels'
import {
  DirectoryResponse,
  EntriesResponse,
  UploadResponse,
} from '../models/responseModels'
import {lazy, Suspense} from 'react'
import SuspenseLoading from '../components/ui/SuspenseLoading'

const LazyFiles = lazy(() => import('../components/upload/Files'))
const LazyEntries = lazy(() => import('../components/upload/Entries'))

function Entries() {
  return (
    <Suspense fallback={<SuspenseLoading />}>
      <LazyEntries />
    </Suspense>
  )
}

function Files() {
  return (
    <Suspense fallback={<SuspenseLoading />}>
      <LazyFiles />
    </Suspense>
  )
}

const pathRoute: Route<DirectoryRequest, DirectoryResponse> = {
  path: ':name',
  request: {'*': {size: '*'}},
  component: Files,
}
pathRoute.children = [pathRoute]

const filesRoute: Route<DirectoryRequest, DirectoryResponse> = {
  ...pathRoute,
  path: 'files',
}

const entriesRoute: Route<EntriesRequest, EntriesResponse> = {
  path: 'entries',
  request: {
    '*': {
      entry_id: '*',
      mainfile_path: '*',
    },
  },
  component: Entries,
}

export const uploadRoute: Route<UploadRequest, UploadResponse> = {
  path: 'uploads/:uploadId',
  redirect: ({relativePath}) => relativePath('files'),
  request: {
    upload_id: '*',
    upload_name: '*',
  },
  component: UploadPage,
  children: [filesRoute, entriesRoute],
}

function UploadPage() {
  console.log('render upload')
  const {
    fullMatch,
    index,
    isLeaf,
    params: {uploadId},
    relativePath,
  } = useRoute()
  const {upload_name} = useRouteData<UploadRequest, UploadResponse>()
  const tab = fullMatch[index + 1]?.path || 'files'

  if (isLeaf) {
    return <Redirect to={relativePath('files')} />
  }

  return (
    <Page title={(upload_name || uploadId) as string}>
      <Paper>
        <Tabs value={tab}>
          <Tab
            label='Files'
            value='files'
            component={Link}
            to={relativePath('files')}
          />
          <Tab
            label='Entries'
            value='entries'
            component={Link}
            to={relativePath('entries')}
          />
        </Tabs>
        <Outlet />
      </Paper>
    </Page>
  )
}
