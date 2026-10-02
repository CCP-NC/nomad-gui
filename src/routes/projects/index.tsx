import {createFileRoute} from '@tanstack/react-router'

import {getProjectsOptions} from '../../api/queries'
import ProjectsPage from '../../pages/projects/ProjectsPage'
import {RouterContext} from '../__root'

export type ProjectsSearch = {
  order_by?: string
  order?: 'asc' | 'desc'
  page?: number
  page_size?: number
  owned?: boolean
  is_published?: boolean
  upload_name?: string
  upload_ids?: string[]
}

const projectsSearchDefaults: ProjectsSearch = {
  order_by: 'upload_create_time',
  order: 'desc',
}

export const Route = createFileRoute('/projects/')({
  component: ProjectsPage,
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
      getProjectsOptions(routerContext.api, deps),
    )
  },
})
