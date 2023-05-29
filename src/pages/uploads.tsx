import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
} from '@mui/material'
import Page from '../components/Page'
import {useRoute} from '../hooks/useRoute'
import {Link} from 'wouter'
import {UploadResponse, UploadsResponse} from '../models/responseModels'
import {UploadsQuery} from '../models/queryModels'
import {Route, useRouteData} from '../hooks/useData'

export const uploadsRoute: Route<UploadsQuery, UploadsResponse> = {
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
  const {relativePath} = useRoute()
  const data = useRouteData(uploadsRoute)

  return (
    <Page title='Your uploads'>
      <Paper>
        <List>
          {Object.keys(data).map((key) => {
            const upload = data[key] as UploadResponse
            return (
              <ListItem key={key} disablePadding>
                <ListItemButton component={Link} to={relativePath(key, 'raw')}>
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
