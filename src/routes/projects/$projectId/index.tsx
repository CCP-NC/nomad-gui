import {createFileRoute} from '@tanstack/react-router'

import {getProjectFilesOptions} from '../../../api/queries'
import ProjectOverview from '../../../pages/project/ProjectOverview'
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
      getProjectFilesOptions(
        routerContext.api,
        params.projectId,
        '',
        deps,
        'only-current-path',
      ),
    )
  },
})
