import {createFileRoute} from '@tanstack/react-router'

import {getDefaultAppOptions} from '../../../api/appQueries'
import ProjectEntries from '../../../pages/project/ProjectEntries'
import {RouterContext} from '../../__root'

export const Route = createFileRoute('/projects/$projectId/entries/')({
  component: ProjectEntries,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getDefaultAppOptions(routerContext.api, [params.projectId]),
    )
  },
})
