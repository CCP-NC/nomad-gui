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
import projectsRoute from './pages/projects/projectsRoute'
import settingsRoute from './pages/settings/settingsRoutes'
import usersRoute from './pages/users/usersRoutes'

export const rootRoute = {
  routeId: 'root',
  path: '',
  component: App,
  access: 'public' as const,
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
    {...homeRoute, access: 'public' as const},
    {...documentationRoute, access: 'public' as const},
    {...projectsRoute, access: 'private' as const},
    {...groupsRoute, access: 'private' as const},
    {...appsRoute, access: 'public' as const},
    {...appRoute, access: 'public' as const},
    {...appEntryRoute, access: 'public' as const},
    {...northRoute, access: 'private' as const},
    {...actionsRoute, access: 'private' as const},
    {...createActionRoute, access: 'private' as const},
    {...actionInstanceRoute, access: 'private' as const},
    {...settingsRoute, access: 'private' as const},
    {...usersRoute, access: 'public' as const},
  ],
}
