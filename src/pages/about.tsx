import {Box, Paper, Typography} from '@mui/material'
import {RouteNode} from '../hooks/useRoute'
import Page from '../components/Page'

export const aboutRoute: RouteNode = {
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
