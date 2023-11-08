import {Box, Paper, Typography} from '@mui/material'
import React, {Suspense} from 'react'

import Page from '../components/page/Page'
import {Route} from '../hooks/useRoute'

const BigComponent = React.lazy(() => import('../components/BigComponent'))

export const aboutRoute: Route = {
  path: 'about/*',
  component: About,
}

function About() {
  return (
    <Page title='About'>
      <Paper>
        <Box padding={2} height='2028px'>
          <Typography>Some basic content</Typography>
          <Suspense fallback={<div>loading ...</div>}>
            <BigComponent />
          </Suspense>
        </Box>
      </Paper>
    </Page>
  )
}
