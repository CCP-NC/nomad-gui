import {Route} from '../../components/routing/types'
import {UploadRequest} from '../../models/requestModels'
import {UploadResponse} from '../../models/responseModels'

const documentationRoute: Route<UploadRequest, UploadResponse> = {
  path: 'docs',
  children: [
    {
      path: 'layout',
      lazyComponent: async () => import('./LayoutDocumentation'),
    },
  ],
}

export default documentationRoute
