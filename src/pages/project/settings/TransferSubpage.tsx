import {useSuspenseQuery} from '@tanstack/react-query'

import {getProjectQuery} from '../../../api/queries'
import useApi from '../../../api/useApi'
import {TransferIcon} from '../../../components/misc/icons'
import {PageActions} from '../../../components/page/PageActions'
import TransferProject from '../../../components/projectSettings/TransferProject'
import {Route as projectRoute} from '../../../routes/projects/$projectId'

export default function TransferSubpage() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const {data} = useSuspenseQuery(getProjectQuery(api!, projectId))

  return (
    <>
      <PageActions icon={<TransferIcon color='primary' />} title='Transfer' />
      <TransferProject project={data} />
    </>
  )
}
