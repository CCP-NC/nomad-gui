import Page from '../components/Page'
import {useRoute} from '../hooks/useRoute'
import {Route} from '../utils/api'

export const entryRoute: Route = {
  path: 'uploads/:uploadsId/entries/:entryId',
  query: {
    entry_name: '*',
  },
  component: EntryPage,
}

function EntryPage() {
  const {
    data,
    params: {entryId},
  } = useRoute()

  return <Page title={(data?.entry_name || entryId) as string}></Page>
}
