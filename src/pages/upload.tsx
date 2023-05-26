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
import {Outlet, useRoute, useRouteData} from '../hooks/useRoute'
import {JSONObject} from '../utils/utils'
import {Route} from '../utils/api'

const rawRoute: Route = {
  path: ':name',
  query: {'*': {}},
  component: Raw,
}
rawRoute.children = [rawRoute]

export const uploadRoute: Route = {
  path: 'uploads',
  children: [
    {
      path: ':uploadId',
      query: {
        upload_id: '*',
        upload_name: '*',
      },
      component: UploadPage,
      children: [
        {
          ...rawRoute,
          query: {'*': {}},
          path: 'raw',
        },
        {
          path: 'entries',
          query: {
            '*': {
              entry_id: '*',
              entry_name: '*',
            },
          },
          component: Entries,
        },
      ],
    },
  ],
}

function Raw() {
  console.log('render raw')
  const {relativePath, isLeaf} = useRoute()
  const data = useRouteData()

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
  const data = useRouteData()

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
    match,
    index,
    data,
    isLeaf,
    params: {uploadId},
    relativePath,
  } = useRoute()
  const {upload_name} = data as JSONObject
  const tab = match[index + 1]?.path || 'raw'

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
