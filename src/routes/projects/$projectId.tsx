import {createFileRoute} from '@tanstack/react-router'

import {ApiError} from '../../api/ApiProvider'
import {getProjectQuery} from '../../api/queries'
import {UploadsResponse} from '../../models/graphResponseModels'
import ProjectPage from '../../pages/project/ProjectPage'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/projects/$projectId')({
  component: ProjectPage,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    const data = routerContext.queryClient.ensureQueryData(
      getProjectQuery(routerContext.api, params.projectId),
    )
    const resolvedData = await data
    if (
      (resolvedData?.uploads?.[params.projectId] as UploadsResponse)
        ?.m_errors?.[0]?.error_type === 'NOTFOUND'
    ) {
      throw new ApiError('Not found', 404)
    }
    return data
  },
})
