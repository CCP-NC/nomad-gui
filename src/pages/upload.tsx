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
import {JSONObject} from '../utils/utils'
import {ReactNode} from 'react'
import {Route} from '../utils/api'

const rawRoute: Route = {
  path: ':name',
  query: ({name}) => [name as string, {'*': {}}],
  component: Raw,
}
rawRoute.children = [rawRoute]

export const uploadRoute: Route = {
  path: 'uploads',
  children: [
    {
      path: ':uploadId',
      query: ({uploadId}) => [
        uploadId as string,
        {
          upload_id: '*',
          upload_name: '*',
        },
      ],
      component: UploadPage,
      children: [
        {
          ...rawRoute,
          query: () => ['raw', {'*': {}}],
          path: 'raw',
        },
        {
          path: 'entries',
          query: () => [
            'entries',
            {
              '*': {
                entry_id: '*',
                entry_name: '*',
              },
            },
          ],
          component: Entries,
        },
      ],
    },
  ],
}

type UploadContentTab = 'raw' | 'data'

function Raw() {
  console.log('render raw')
  const {path, data, isLast} = useRoute()

  if (!isLast) {
    return <Outlet />
  }

  return (
    <UploadTabs tab='raw'>
      <List>
        {Object.keys(data as JSONObject).map((key) => {
          return (
            <ListItem key={key} disablePadding>
              <ListItemButton component={Link} to={`${path}/${key}`}>
                <ListItemText>{key}</ListItemText>
              </ListItemButton>
            </ListItem>
          )
        })}
      </List>
    </UploadTabs>
  )
}

function Entries() {
  console.log('render entries')
  const {path, data} = useRoute()

  return (
    <UploadTabs tab='data'>
      <List>
        {Object.keys(data as JSONObject).map((key) => {
          return (
            <ListItem key={key} disablePadding>
              <ListItemButton component={Link} to={`${path}/${key}`}>
                <ListItemText>{key}</ListItemText>
              </ListItemButton>
            </ListItem>
          )
        })}
      </List>
    </UploadTabs>
  )
}

function UploadTabs({
  children,
  tab,
}: {
  children: ReactNode
  tab: UploadContentTab
}) {
  const {
    params: {uploadId},
  } = useRoute()
  return (
    <Paper>
      <Tabs value={tab}>
        <Tab
          label='Files'
          value='raw'
          component={Link}
          to={`/uploads/${uploadId}/raw`}
        />
        <Tab
          label='Entries'
          value='data'
          component={Link}
          to={`/uploads/${uploadId}/entries`}
        />
      </Tabs>
      {children}
    </Paper>
  )
}

function UploadPage() {
  console.log('render upload')
  const {
    data,
    isLast,
    params: {uploadId},
  } = useRoute()
  const {upload_name} = data as JSONObject

  if (isLast) {
    return <Redirect to={`/uploads/${uploadId}/raw`} />
  }

  return (
    <Page title={(upload_name || uploadId) as string}>
      <Outlet />
    </Page>
  )
}
