import {useSuspenseQuery} from '@tanstack/react-query'

import {getProjectQuery} from '../../../api/queries'
import useApi from '../../../api/useApi'
import {DeleteIcon} from '../../../components/misc/icons'
import {PageActions} from '../../../components/page/PageActions'
import DeleteProjectCard from '../../../components/projectSettings/DeleteProject'
import {Route as projectRoute} from '../../../routes/projects/$projectId'

export default function DeleteSubpage() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const {data} = useSuspenseQuery(getProjectQuery(api!, projectId))

  const {published} = data

  return (
    <>
      <PageActions icon={<DeleteIcon color='primary' />} title='Delete' />
      <DeleteProjectCard disabled={published} projectId={projectId} />
    </>
  )
}
