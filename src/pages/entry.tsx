import Page from '../components/Page'
import {useRoute} from '../hooks/useRoute'
import {Route} from '../utils/api'

export const entryRoute: Route = {
  path: 'uploads',
  children: [
    {
      path: ':uploadId',
      children: [
        {
          path: 'entries',
          children: [
            {
              path: ':entryId',
              query: ({entryId}) => [
                entryId as string,
                {
                  entry_name: '*',
                },
              ],
              component: EntryPage,
            },
          ],
        },
      ],
    },
  ],
}

function EntryPage() {
  const {
    data,
    params: {entryId},
  } = useRoute()

  return <Page title={(data?.entry_name || entryId) as string}></Page>
}
