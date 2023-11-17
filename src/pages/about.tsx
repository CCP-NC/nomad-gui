import {Box, Paper, Typography} from '@mui/material'

import BigComponent from '../components/BigComponent'
import Page from '../components/page/Page'

export default function About() {
  return (
    <Page title='About'>
      <Paper>
        <Box padding={2} height='2028px'>
          <Typography>Some basic content</Typography>
          <BigComponent />
        </Box>
      </Paper>
    </Page>
  )
}
