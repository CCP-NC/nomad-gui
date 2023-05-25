import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
} from '@mui/material'
import Page from '../components/Page'
import {Link} from 'wouter'
import {Route, Upload} from '../utils/api'
import {useRoute, useRouteData} from '../hooks/useRoute'

export const uploadsRoute: Route = {
  path: 'uploads',
  component: UploadsPage,
  query: {
    '*': {
      upload_name: '*',
    },
  },
}

function UploadsPage() {
  console.log('render uploads')
  const {path} = useRoute()
  const {data} = useRouteData()

  return (
    <Page title='Your uploads'>
      <Paper>
        <List>
          {Object.keys(data).map((key) => {
            const upload = data[key] as Upload
            return (
              <ListItem key={key} disablePadding>
                <ListItemButton component={Link} to={`${path}/${key}/raw`}>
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
