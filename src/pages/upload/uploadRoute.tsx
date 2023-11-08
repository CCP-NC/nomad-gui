import {Suspense, lazy} from 'react'

import SuspenseLoading from '../../components/SuspenseLoading'
import {Route} from '../../hooks/useRoute'
import {
  DirectoryRequest,
  EntriesRequest,
  UploadRequest,
} from '../../models/requestModels'
import {
  DirectoryResponse,
  EntriesResponse,
  UploadResponse,
} from '../../models/responseModels'
import {components} from '../../utils/mdx/components'
import UploadOverview from './UploadOverview.mdx'
import UploadPage from './UploadPage'
import UploadSettings from './UploadSettings.mdx'

const LazyUploadFiles = lazy(() => import('./UploadFiles'))
const LazyEntries = lazy(() => import('./Entries'))

function Entries() {
  return (
    <Suspense fallback={<SuspenseLoading />}>
      <LazyEntries />
    </Suspense>
  )
}

function UploadFiles() {
  return (
    <Suspense fallback={<SuspenseLoading />}>
      <LazyUploadFiles />
    </Suspense>
  )
}

const pathRoute: Route<DirectoryRequest, DirectoryResponse> = {
  path: ':name',
  request: {m_request: {directive: 'plain'}, '*': '*'},
  component: UploadFiles,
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

const uploadRoute: Route<UploadRequest, UploadResponse> = {
  path: 'uploads/:uploadId',
  redirect: ({relativePath}) => relativePath('files'),
  request: {
    upload_id: '*',
    upload_name: '*',
  },
  component: UploadPage,
  children: [
    {
      path: 'overview',
      component: () => <UploadOverview components={components} />,
    },
    filesRoute,
    entriesRoute,
    {
      path: 'settings',
      component: () => <UploadSettings components={components} />,
    },
  ],
}

export default uploadRoute
