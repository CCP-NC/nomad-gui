import {createFileRoute} from '@tanstack/react-router'

import ProjectFiles from '../../../../pages/project/ProjectFiles'
import {getProjectFilesQuery} from '../../../../queries/queries'
import {RouterContext} from '../../../../routeExports'

export type ProjectFilesSearch = {
  order_by?: string
  order?: 'asc' | 'desc'
  page?: number
  page_size?: number
}

// eslint-disable-next-line react-refresh/only-export-components
export const projectFilesSearchDefaults: ProjectFilesSearch = {}

export const Route = createFileRoute('/projects/$projectId/files/$')({
  component: ProjectFiles,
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
      getProjectFilesQuery(
        routerContext.api,
        params.projectId,
        params._splat!,
        deps,
      ),
    )
  },
})
