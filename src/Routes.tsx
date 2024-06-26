import {RouterOptions} from 'wouter'

import App from './components/app/App'
import ErrorMessage from './components/app/ErrorMessage'
import Page from './components/page/Page'
import mdxPageRoute from './components/page/mdxPageRoute'
import Router from './components/routing/Router'
import loader from './components/routing/loader'
import Analyze from './pages/Analyze.mdx'
import Explore from './pages/Explore.mdx'
import documentationRoute from './pages/documentation/documentationRoute'
import groupsRoute from './pages/groups/groupsRoute'
import homeRoute from './pages/home/homeRoute'
import uploadsRoute from './pages/uploads/uploadsRoute'
import {ENV} from './utils/env'

const rootRoute = {
  path: '',
  component: App,
  errorComponent: () => (
    <App>
      <Page fullwidth>
        <ErrorMessage />
      </Page>
    </App>
  ),
  children: [
    homeRoute,
    uploadsRoute,
    groupsRoute,
    mdxPageRoute('explore', Explore),
    mdxPageRoute('analyze', Analyze),
    documentationRoute,
  ],
}

export default function Routes() {
  const props = {} as RouterOptions
  if (ENV.MODE === 'production' && ENV.BASE_URL !== '/') {
    props.base = ENV.BASE_URL
  }
  return <Router route={rootRoute} loader={loader} {...props} />
}
