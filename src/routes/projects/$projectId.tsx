import {createFileRoute} from '@tanstack/react-router'

import {buildMinimalHead, buildNomadHead, isProduction} from '../-utils'
import {getProjectOptions} from '../../api/queries'
import {UploadResponse, UploadsResponse} from '../../models/graphResponseModels'
import ProjectPage from '../../pages/project/ProjectPage'
import ProjectRouteError, {
  ProjectNotFoundError,
} from '../../pages/project/ProjectRouteError'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/projects/$projectId')({
  component: ProjectPage,
  errorComponent: ProjectRouteError,
  // Keep-alive is set on this layout route (not on the entries tab): project
  // entry pages live outside this layout ($projectId_), so navigating from
  // the entries tab to an entry unmounts the whole project section. Caching
  // the layout preserves the active tab - most importantly the entries tab,
  // which renders the expensive search interface. See KeepAliveOutlet.
  staticData: {keepAlive: true},
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    const data = routerContext.queryClient.ensureQueryData(
      getProjectOptions(routerContext.api, params.projectId),
    )
    const resolvedData = await data
    if (
      (resolvedData?.uploads?.[params.projectId] as UploadsResponse)
        ?.m_errors?.[0]?.error_type === 'NOTFOUND'
    ) {
      throw new ProjectNotFoundError()
    }
    return data
  },
  head: ({loaderData, params}) => {
    if (!isProduction()) {
      return buildMinimalHead()
    }
    const project = loaderData?.uploads?.[params.projectId] as UploadResponse
    const titleName = project?.upload_name
    if (!project?.published || !titleName) {
      return {}
    }

    const title = `NOMAD Project - ${titleName}`
    const description = `Explore the NOMAD Project: ${titleName}. Access materials science data and research outputs.`
    const url = `https://nomad-lab.eu/prod/v1/gui/v2/projects/${params.projectId}`
    const image = 'https://nomad-lab.eu/nomad-lab/assets/nomad.svg'

    return buildNomadHead({title, description, url, image})
  },
})
