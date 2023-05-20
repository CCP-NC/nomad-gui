import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  Tab,
  Tabs,
} from '@mui/material'
import useRoute, {RouteNode, useRouteData} from '../hooks/useRoute'
import Page from '../components/Page'
import {Link, Redirect} from 'wouter'
import {Entry} from '../utils/api'
import {entryRoute} from './entry'
import useData from '../hooks/useData'

enum UploadContentTab {
  raw = 'raw',
  data = 'data',
}

const pathRoute: RouteNode = {
  component: () => <UploadPage tab={UploadContentTab.raw} />,
}
pathRoute.children = {
  ':name': pathRoute,
}
export const uploadRoute: RouteNode = {
  component: function RedirectToRaw() {
    const {path} = useRoute()
    return <Redirect to={`${path}/raw`} />
  },
  children: {
    raw: {
      ...pathRoute,
      noBreadcrumb: true,
    },
    data: {
      key: 'entries',
      component: () => <UploadPage tab={UploadContentTab.data} />,
      children: {
        ':entryId': entryRoute,
      },
    },
  },
}

function Raw() {
  const {path} = useRoute()
  const data = useRouteData(() => ({'*': {}}), [])

  if (!data) {
    return null
  }

  return (
    <Paper>
      <List>
        {Object.keys(data).map((key) => {
          return (
            <ListItem key={key} disablePadding>
              <ListItemButton component={Link} to={`${path}/${key}`}>
                <ListItemText>{key}</ListItemText>
              </ListItemButton>
            </ListItem>
          )
        })}
      </List>
    </Paper>
  )
}

function Entries() {
  const {path} = useRoute()
  const data = useRouteData(() => ({'*': {}}), []) as
    | {[id: string]: Entry}
    | undefined

  if (!data) {
    return null
  }

  return (
    <Paper>
      <List>
        {Object.keys(data).map((key) => {
          return (
            <ListItem key={key} disablePadding>
              <ListItemButton component={Link} to={`${path}/${key}`}>
                <ListItemText>{key}</ListItemText>
              </ListItemButton>
            </ListItem>
          )
        })}
      </List>
    </Paper>
  )
}

function UploadPage({tab}: {tab: UploadContentTab}) {
  console.log('render upload')

  const {
    params: {uploadId},
  } = useRoute()
  const data = useData(
    () => ({
      uploads: {
        [uploadId as string]: {
          upload_name: '*',
          upload_id: '*',
        },
      },
    }),
    [uploadId],
  )

  const upload = data?.uploads?.[uploadId as string]

  return (
    <Page title={upload?.upload_name || (uploadId as string)}>
      <Tabs value={tab}>
        <Tab
          label='Files'
          value={UploadContentTab.raw}
          component={Link}
          to={`/uploads/${uploadId}/raw`}
        />
        <Tab
          label='Entries'
          value={UploadContentTab.data}
          component={Link}
          to={`/uploads/${uploadId}/data`}
        />
      </Tabs>
      {tab === UploadContentTab.raw && <Raw />}
      {tab === UploadContentTab.data && <Entries />}
    </Page>
  )
}
