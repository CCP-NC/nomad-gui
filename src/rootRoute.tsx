import App from './components/app/App'
import ErrorMessage from './components/app/ErrorMessage'
import Page from './components/page/Page'
import mdxPageRoute from './components/page/mdxPageRoute'
import useRouteError from './components/routing/useRouteError'
import Analyze from './pages/Analyze.mdx'
import appsRoute, {appEntryRoute, appRoute} from './pages/apps/appsRoute'
import documentationRoute from './pages/documentation/documentationRoute'
import groupsRoute from './pages/groups/groupsRoute'
import homeRoute from './pages/home/homeRoute'
import uploadsRoute from './pages/uploads/uploadsRoute'

export const rootRoute = {
  routeId: 'root',
  path: '',
  component: App,
  errorComponent: function ErrorComponent() {
    const error = useRouteError()
    return (
      <App>
        <Page fullwidth>
          <ErrorMessage error={error} />
        </Page>
      </App>
    )
  },
  children: [
    homeRoute,
    uploadsRoute,
    groupsRoute,
    appsRoute,
    appRoute,
    appEntryRoute,
    mdxPageRoute('analyze', Analyze),
    documentationRoute,
  ],
}
