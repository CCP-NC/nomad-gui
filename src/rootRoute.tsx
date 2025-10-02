import App from './components/app/App'
import ErrorMessage from './components/app/ErrorMessage'
import Page from './components/page/Page'
import useRouteError from './components/routing/useRouteError'
import {
  actionInstanceRoute,
  actionsRoute,
  createActionRoute,
} from './pages/actions/actionsRoute'
import appsRoute, {appEntryRoute, appRoute} from './pages/apps/appsRoute'
import documentationRoute from './pages/documentation/documentationRoute'
import groupsRoute from './pages/groups/groupsRoute'
import homeRoute from './pages/home/homeRoute'
import northRoute from './pages/north/northRoute'
import uploadsRoute from './pages/uploads/uploadsRoute'

export const rootRoute = {
  routeId: 'root',
  path: '',
  component: App,
  errorComponent: function ErrorComponent() {
    const error = useRouteError()
    return (
      <App>
        <Page maxWidth='unset'>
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
    documentationRoute,
    northRoute,
    actionsRoute,
    createActionRoute,
    actionInstanceRoute,
  ],
}
