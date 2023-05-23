import {Box, Paper, Typography} from '@mui/material'
import Page from '../components/Page'
import {Route} from '../hooks/useRoute'

export const aboutRoute: Route = {
  path: 'about',
  component: About,
}

function About() {
  return (
    <Page title='About'>
      <Paper>
        <Box padding={2} height='2028px'>
          <Typography>Some basic content</Typography>
        </Box>
      </Paper>
    </Page>
  )
}
