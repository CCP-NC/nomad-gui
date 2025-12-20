import {createFileRoute} from '@tanstack/react-router'

import ProjectOverview from '../../../pages/project/ProjectOverview'
import {getProjectFilesQuery} from '../../../queries/queries'
import {RouterContext} from '../../__root'
import {ProjectFilesSearch, projectFilesSearchDefaults} from './files/$'

export const Route = createFileRoute('/projects/$projectId/')({
  component: ProjectOverview,
  validateSearch: (search) => {
    return {
      ...projectFilesSearchDefaults,
      ...search,
    } as ProjectFilesSearch
  },
  loaderDeps: ({search}) => search,
  loader: async ({context, params, deps}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getProjectFilesQuery(routerContext.api, params.projectId, '', deps),
    )
  },
})
