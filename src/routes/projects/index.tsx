import {createFileRoute} from '@tanstack/react-router'

import NotFound from '../../components/routing/NotFound'
import RouterError from '../../components/routing/RouterError'
import ProjectsPage from '../../pages/projects/ProjectsPage'
import {getProjectsQuery} from '../../queries/queries'
import {RouterContext} from '../__root'

export type ProjectsSearch = {
  order_by?: string
  order?: 'asc' | 'desc'
  page?: number
  page_size?: number
  owned?: boolean
}

const projectsSearchDefaults: ProjectsSearch = {
  order_by: 'upload_create_time',
  order: 'desc',
}

export const Route = createFileRoute('/projects/')({
  component: ProjectsPage,
  notFoundComponent: NotFound,
  errorComponent: RouterError,
  validateSearch: (search) => {
    return {
      ...projectsSearchDefaults,
      ...search,
    } as ProjectsSearch
  },
  loaderDeps: ({search}) => search as ProjectsSearch,
  loader: async ({context, deps}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getProjectsQuery(routerContext.api, deps),
    )
  },
})
