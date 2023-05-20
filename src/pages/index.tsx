import {Link} from 'wouter'
import {RouteNode} from '../hooks/useRoute'
import {aboutRoute} from './about'
import {Button} from '@mui/material'
import Page from '../components/Page'
import {uploadsRoute} from './uploads'

export const indexRoute: RouteNode = {
  children: {
    uploads: uploadsRoute,
    about: aboutRoute,
  },
  component: Index,
  label: 'home',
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
    </Page>
  )
}
