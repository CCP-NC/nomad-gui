import {Button} from '@mui/material'

import Page from '../../components/page/Page'
import Link from '../../components/routing/Link'

export default function Index() {
  return (
    <Page title='NOMAD'>
      <Button component={Link} to='/uploads'>
        Projects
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
