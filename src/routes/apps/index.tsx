import {createFileRoute} from '@tanstack/react-router'

import {buildMinimalHead, buildNomadHead, isProduction} from '../-utils'
import {getAppsOptions} from '../../api/appQueries'
import AppsPage from '../../pages/apps/AppsPage'
import {RouterContext} from '../__root'

const title = 'NOMAD Apps'

const description =
  'Explore NOMAD Apps, offering interactive tools and tailored interfaces for specific materials science domains and workflows.'

const url = 'https://nomad-lab.eu/prod/v1/gui/v2/apps'
const image = 'https://nomad-lab.eu/nomad-lab/assets/nomad.svg'

export const Route = createFileRoute('/apps/')({
  component: AppsPage,
  loader: async ({context}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getAppsOptions(routerContext.api),
    )
  },
  head: () => {
    if (!isProduction()) {
      return buildMinimalHead()
    }
    return buildNomadHead({title, description, url, image})
  },
})
