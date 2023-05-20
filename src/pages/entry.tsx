import useRoute, {RouteNode, useRouteData} from '../hooks/useRoute'
import Page from '../components/Page'
import {Entry} from '../utils/api'

export const entryRoute: RouteNode = {
  component: EntryPage,
}

function EntryPage() {
  console.log('render entry')
  const {
    params: {entryId},
  } = useRoute()
  const data = useRouteData() as Entry | undefined

  return <Page title={data?.entry_name || (entryId as string)}></Page>
}
