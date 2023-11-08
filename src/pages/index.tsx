import {Button} from '@mui/material'
import {Link} from 'wouter'

import Page from '../components/page/Page'
import {Route} from '../hooks/useRoute'

export const indexRoute: Route = {
  path: '',
  component: Index,
}

function Index() {
  return (
    <Page title='NOMAD'>
      <Button component={Link} to='/uploads'>
        Uploads
      </Button>
      <Button color='secondary' component={Link} to='/about'>
        About
      </Button>
      <Button color='secondary' component={Link} to='/does/not/exist'>
        No route
      </Button>
      <Button color='secondary' component={Link} to='/uploads/missing/raw'>
        Missing upload
      </Button>
    </Page>
  )
}
