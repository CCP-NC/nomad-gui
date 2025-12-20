import {createFileRoute} from '@tanstack/react-router'

import ProjectEntries from '../../../pages/project/ProjectEntries'
import {getDefaultAppQuery} from '../../../queries/queries'
import {RouterContext} from '../../__root'

export const Route = createFileRoute('/projects/$projectId/entries/')({
  component: ProjectEntries,
  staticData: {keepAlive: true},
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getDefaultAppQuery(routerContext.api, params.projectId),
    )
  },
})
