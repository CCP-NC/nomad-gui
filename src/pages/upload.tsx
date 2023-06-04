import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  Tab,
  Tabs,
} from '@mui/material'
import Page from '../components/Page'
import {Link, Redirect} from 'wouter'
import {Outlet, useRoute} from '../hooks/useRoute'
import {EntriesQuery, PathQuery, UploadQuery} from '../models/queryModels'
import {
  EntriesResponse,
  PathResponse,
  UploadResponse,
} from '../models/responseModels'
import {Route, useRouteData} from '../hooks/useData'

const pathRoute: Route<PathQuery, PathResponse> = {
  path: ':name',
  query: {'*': {}},
  component: Raw,
}
pathRoute.children = [pathRoute]

const rawRoute: Route<PathQuery, PathResponse> = {
  ...pathRoute,
  path: 'raw',
}

const entriesRoute: Route<EntriesQuery, EntriesResponse> = {
  path: 'entries',
  query: {
    '*': {
      entry_id: '*',
      entry_name: '*',
    },
  },
  component: Entries,
}

export const uploadRoute: Route<UploadQuery, UploadResponse> = {
  path: 'uploads/:uploadId',
  redirect: ({relativePath}) => relativePath('raw'),
  query: {
    upload_id: '*',
    upload_name: '*',
  },
  component: UploadPage,
  children: [rawRoute, entriesRoute],
}

function Raw() {
  console.log('render raw')
  const {relativePath, isLeaf} = useRoute()
  const data = useRouteData(pathRoute)

  if (!isLeaf) {
    return <Outlet />
  }

  return (
    <List>
      {Object.keys(data).map((name) => {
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
      {Object.keys(data).map((entryId) => {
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
  const tab = fullMatch[index + 1]?.path || 'raw'

  if (isLeaf) {
    return <Redirect to={relativePath('raw')} />
  }

  return (
    <Page title={(upload_name || uploadId) as string}>
      <Paper>
        <Tabs value={tab}>
          <Tab
            label='Files'
            value='raw'
            component={Link}
            to={relativePath('raw')}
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
