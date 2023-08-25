import {
  Box,
  Button,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
} from '@mui/material'
import {Link} from 'wouter'
import Page from '../components/Page'
import {useRouteData} from '../hooks/useData'
import {Route, useRoute} from '../hooks/useRoute'
import {UploadsRequest} from '../models/requestModels'
import {
  PaginationResponse,
  UploadResponse,
  UploadsResponse,
} from '../models/responseModels'
import useSearch from '../hooks/useSearch'

interface Search {
  page: number
}

export const uploadsRoute: Route<UploadsRequest, UploadsResponse, Search> = {
  path: 'uploads',
  component: UploadsPage,
  validateSearch: (search) => ({
    page: parseInt(search.page) || 0,
  }),
  request: (params, search) => ({
    m_request: {
      pagination: {
        page: search.page,
        page_size: 5,
      },
    },
    '*': {
      upload_name: '*',
    },
  }),
}

function UploadsPage() {
  console.log('render uploads')
  const {relativePath} = useRoute(uploadsRoute)
  const search = useSearch(uploadsRoute)
  const data = useRouteData(uploadsRoute)
  const pagination = data.m_response?.pagination as Required<PaginationResponse>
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
        <Box margin={2}>
          <Button
            disabled={search.page === 0}
            component={Link}
            to={relativePath('', {page: String(search.page - 1)})}
          >
            prev
          </Button>
          <Button
            disabled={
              (search.page + 1) * pagination.page_size >= pagination.total
            }
            component={Link}
            to={relativePath('', {page: String(search.page + 1)})}
          >
            next
          </Button>
        </Box>
      </Paper>
    </Page>
  )
}
