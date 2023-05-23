import Page from '../components/Page'
import {Route, useRoute} from '../hooks/useRoute'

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
              query: {
                entry_name: '*',
              },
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
