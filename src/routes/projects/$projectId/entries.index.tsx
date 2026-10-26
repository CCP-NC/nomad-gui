import {createFileRoute} from '@tanstack/react-router'

import {getDefaultAppOptions} from '../../../api/appQueries'
import {getProjectOptions} from '../../../api/queries'
import {UploadResponse} from '../../../models/graphResponseModels'
import ProjectEntries from '../../../pages/project/ProjectEntries'
import {RouterContext} from '../../__root'

export const Route = createFileRoute('/projects/$projectId/entries/')({
  component: ProjectEntries,
  // This tab renders the expensive search interface. Project entry pages live
  // outside the project layout ($projectId_), so opening one unmounts the
  // whole project page: opting in here keeps that page alive, but only when
  // it is left from this tab. See KeepAliveOutlet.
  staticData: {keepAlive: true},
  loader: async ({context, params}) => {
    const {api, queryClient} = context as RouterContext
    const data = await queryClient.ensureQueryData(
      getProjectOptions(api, params.projectId),
    )
    const project = data?.uploads?.[params.projectId] as UploadResponse
    return queryClient.ensureQueryData(
      getDefaultAppOptions(api, [params.projectId], project?.included_entries),
    )
  },
})
