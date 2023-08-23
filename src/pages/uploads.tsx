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
import {Route, useRouteData} from '../hooks/useData'
import {UploadsRequest} from '../models/requestModels'

export const uploadsRoute: Route<UploadsRequest, UploadsResponse> = {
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
          {Object.keys(data)
            .filter((key) => key !== 'm_response')
            .map((key) => {
              const upload = data[key] as UploadResponse
              return (
                <ListItem key={key} disablePadding>
                  <ListItemButton
                    component={Link}
                    to={relativePath([key, 'files'])}
                  >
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
