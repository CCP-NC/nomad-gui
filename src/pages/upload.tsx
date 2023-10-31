import {Paper, Tab, Tabs, Typography} from '@mui/material'
import {Suspense, lazy} from 'react'
import {Link, Redirect} from 'wouter'
import Page from '../components/page/Page'
import SuspenseLoading from '../components/ui/SuspenseLoading'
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
import {FilesTree} from '../components/navigation/FilesNavigation'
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
  request: {m_request: {directive: 'plain', depth: 2}},
  component: Files,
}
pathRoute.children = [pathRoute]

export const filesRoute: Route<DirectoryRequest, DirectoryResponse> = {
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

  const navigation = (
    <Typography>
      Lorem ipsum dolor sit, amet consectetur adipisicing elit. Nesciunt ipsum
      debitis, architecto consequatur a mollitia culpa nobis unde velit nemo
      veniam delectus deserunt temporibus labore facilis sed exercitationem
      nostrum at!
    </Typography>
  )

  return (
    <Page
      navigation={
        tab === 'files' ? (
          <FilesTree sx={{width: '200px'}} routeData={{fullMatch, index}} />
        ) : (
          navigation
        )
      }
      title={upload_name || uploadId}
      subtitle='This is one of your projects'
    >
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
