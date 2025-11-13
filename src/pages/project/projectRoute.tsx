import {Route} from '../../components/routing/types'
import {
  createPaginationRequest,
  defaultPagination,
  validatePaginationSearch,
} from '../../components/routing/usePagination'
import {
  DirectoryRequest,
  UploadRequest as ProjectRequest,
} from '../../models/graphRequestModels'
import {
  DirectoryResponse,
  UploadResponse as ProjectResponse,
} from '../../models/graphResponseModels'
import {PageBasedPagination} from '../../utils/types'
import entryRoute from '../entry/entryRoute'
import ProjectEntries from './ProjectEntries'
import ProjectSettings from './ProjectSettings'

export const pathRoute: Route<
  DirectoryRequest,
  DirectoryResponse,
  Required<PageBasedPagination>
> = {
  routeId: 'projects/files',
  path: ':name',
  request: ({search, isLeaf}) => ({
    m_request: {
      directive: isLeaf ? 'resolved' : 'plain',
      pagination: isLeaf ? createPaginationRequest(search) : defaultPagination,
      depth: 1,
    },
    '*': '*',
  }),
  onlyRender: '',
  lazyComponent: async () => import('./ProjectFiles'),
  validateSearch: validatePaginationSearch,
}
pathRoute.children = [pathRoute]

export const filesRoute: Route<
  DirectoryRequest,
  DirectoryResponse,
  Required<PageBasedPagination>
> = {
  ...pathRoute,
  path: 'files',
  breadcrumb: <b>files</b>,
}

const entriesRoute: Route = {
  routeId: 'projects/entries',
  path: 'entries',
  breadcrumb: <b>entries</b>,
  component: ProjectEntries,
  // cache: true, // TODO: Caching does not work here for some reason
  onlyRender: '',
  children: [entryRoute],
}

export const projectOverviewRoute: Route<
  DirectoryRequest,
  DirectoryResponse,
  Required<PageBasedPagination>
> = {
  ...pathRoute,
  path: '',
  breadcrumb: <b>overview</b>,
  lazyComponent: async () => import('./ProjectOverview'),
  requestKey: 'files',
}

const projectRoute: Route<ProjectRequest, ProjectResponse> = {
  routeId: 'projects/project',
  path: ':projectId',
  request: {
    errors: '*',
    upload_id: '*',
    upload_name: '*',
    process_status: '*',
    published: '*',
    publish_time: '*',
    with_embargo: '*',
    embargo_length: '*',
    license: '*',
    upload_create_time: '*',
    complete_time: '*',
    main_author: {name: '*', user_id: '*'},
    coauthors: '*',
    reviewers: '*',
    coauthor_groups: '*',
    reviewer_groups: '*',
    writers: '*',
    writer_groups: '*',
    viewers: '*',
    viewer_groups: '*',
    process_running: '*',
    current_process: '*',
  },
  lazyComponent: async () => import('./ProjectPage'),
  breadcrumb: ({path}) => path,
  onlyRender: ['', 'files/*', 'entries', 'settings'],
  children: [
    projectOverviewRoute,
    filesRoute,
    entriesRoute,
    {
      routeId: 'projects/project/settings',
      path: 'settings',
      breadcrumb: <b>settings</b>,
      component: () => <ProjectSettings />,
    },
  ],
}

export default projectRoute
