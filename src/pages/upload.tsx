import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  Tab,
  Tabs,
} from '@mui/material'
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

const pathRoute: Route<DirectoryRequest, DirectoryResponse> = {
  path: ':name',
  request: {'*': {}},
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

function Files() {
  console.log('render files')
  const {relativePath, isLeaf} = useRoute()
  const data = useRouteData(pathRoute)

  if (!isLeaf) {
    return <Outlet />
  }

  return (
    <List>
      {Object.keys(data)
        .filter((key) => key !== 'm_response')
        .map((name) => {
          return (
            <ListItem key={name} disablePadding>
              <ListItemButton component={Link} to={relativePath(name)}>
                <ListItemText>{name}</ListItemText>
              </ListItemButton>
            </ListItem>
          )
        })}
    </List>
  )
}

function Entries() {
  console.log('render entries')
  const {relativePath} = useRoute()
  const data = useRouteData(entriesRoute)

  return (
    <List>
      {Object.keys(data)
        .filter((key) => key !== 'm_response')
        .map((entryId) => {
          return (
            <ListItem key={entryId} disablePadding>
              <ListItemButton component={Link} to={relativePath(entryId)}>
                <ListItemText>{entryId}</ListItemText>
              </ListItemButton>
            </ListItem>
          )
        })}
    </List>
  )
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
  const {upload_name} = useRouteData(uploadRoute)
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
