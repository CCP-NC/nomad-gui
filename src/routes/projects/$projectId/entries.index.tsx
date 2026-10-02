import {createFileRoute} from '@tanstack/react-router'

import {getDefaultAppOptions} from '../../../api/appQueries'
import {getProjectOptions} from '../../../api/queries'
import {UploadResponse} from '../../../models/graphResponseModels'
import ProjectEntries from '../../../pages/project/ProjectEntries'
import {RouterContext} from '../../__root'

export const Route = createFileRoute('/projects/$projectId/entries/')({
  component: ProjectEntries,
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
