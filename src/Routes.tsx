import {Box} from '@mui/material'
import {RouterOptions} from 'wouter'

import ErrorMessage from './components/ErrorMessage'
import App from './components/app/App'
import mdxPageRoute from './components/page/mdxPageRoute'
import Router from './components/routing/Router'
import loader from './components/routing/loader'
import Analyze from './pages/Analyze.mdx'
import Explore from './pages/Explore.mdx'
import devRoute from './pages/dev/devRoute'
import groupsRoute from './pages/groups/groupsRoute'
import homeRoute from './pages/home/homeRoute'
import uploadsRoute from './pages/uploads/uploadsRoute'
import {ENV} from './utils/env'

const rootRoute = {
  path: '',
  component: App,
  errorComponent: () => (
    <App>
      <Box sx={{margin: 2}}>
        <ErrorMessage />
      </Box>
    </App>
  ),
  children: [
    homeRoute,
    uploadsRoute,
    groupsRoute,
    mdxPageRoute('explore', Explore),
    mdxPageRoute('analyze', Analyze),
    devRoute,
  ],
}

export default function Routes() {
  const props = {} as RouterOptions
  if (ENV.MODE === 'production' && ENV.BASE_URL !== '/') {
    props.base = ENV.BASE_URL
  }
  return <Router route={rootRoute} loader={loader} {...props} />
}
