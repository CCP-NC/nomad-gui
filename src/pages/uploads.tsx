import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
} from '@mui/material'
import useRoute, {RouteNode, useRouteData} from '../hooks/useRoute'
import Page from '../components/Page'
import {Link} from 'wouter'
import {uploadRoute} from './upload'
import {Upload} from '../utils/api'

export const uploadsRoute: RouteNode = {
  component: UploadsPage,
  children: {
    ':uploadId': uploadRoute,
  },
}

function UploadsPage() {
  console.log('render uploads')

  const {path} = useRoute()
  const data = useRouteData(() => ({'*': {upload_name: '*'}}), []) || {}

  return (
    <Page title='Your uploads'>
      <Paper>
        <List>
          {Object.keys(data).map((key) => {
            const upload = data[key] as Upload
            return (
              <ListItem key={key} disablePadding>
                <ListItemButton component={Link} to={`${path}/${key}`}>
                  <ListItemText>{upload.upload_name || key}</ListItemText>
                </ListItemButton>
              </ListItem>
            )
          })}
        </List>
      </Paper>
    </Page>
  )
}
