import {createFileRoute} from '@tanstack/react-router'

import {buildMinimalHead, buildNomadHead, isProduction} from '../-utils'
import {getAppOptions} from '../../api/appQueries'
import AppPage from '../../pages/apps/AppPage'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/apps/$appPath/')({
  component: AppPage,
  // App pages are expensive to render (search context, dashboard plots) and
  // users cycle between an app and its entries constantly: keep the rendered
  // page alive across navigations. See KeepAliveOutlet.
  staticData: {keepAlive: true},
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getAppOptions(routerContext.api, params.appPath),
    )
  },
  head: ({loaderData, params}) => {
    if (!isProduction()) {
      return buildMinimalHead()
    }
    const appLabel = loaderData?.app?.label || params.appPath

    const title = `NOMAD App - ${appLabel}`
    const description = `Explore the ${appLabel} app on the NOMAD platform. Tailored interfaces for materials science workflows.`
    const url = `https://nomad-lab.eu/prod/v1/gui/v2/apps/${params.appPath}`
    const image = 'https://nomad-lab.eu/nomad-lab/assets/nomad.svg'

    return buildNomadHead({title, description, url, image})
  },
})
