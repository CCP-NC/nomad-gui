import {Box} from '@mui/material'

import ErrorMessage from './components/ErrorMessage'
import App from './components/app/App'
import mdxPageRoute from './components/page/mdxPageRoute'
import Router from './components/routing/Router'
import loader from './components/routing/loader'
import Analyze from './pages/Analyze.mdx'
import Explore from './pages/Explore.mdx'
import devRoute from './pages/dev/devRoute'
import homeRoute from './pages/home/homeRoute'
import uploadsRoute from './pages/uploads/uploadsRoute'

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
    mdxPageRoute('explore', Explore),
    mdxPageRoute('analyze', Analyze),
    {
      path: 'about',
      lazyComponent: async () => import('./pages/about'),
    },
    devRoute,
  ],
}

export default function Routes() {
  return <Router route={rootRoute} loader={loader} />
}
