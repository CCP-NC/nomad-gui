import {Route} from '../../components/routing/types'
import {UploadRequest as ProjectRequest} from '../../models/graphRequestModels'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

const documentationRoute: Route<ProjectRequest, ProjectResponse> = {
  path: 'docs',
  routeId: 'docs',
  children: [
    {
      routeId: 'docs/layout',
      path: 'layout',
      lazyComponent: async () => import('./LayoutDocumentation'),
    },
  ],
}

export default documentationRoute
