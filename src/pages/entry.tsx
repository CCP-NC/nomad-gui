import {PropsWithChildren, useMemo} from 'react'
import Page from '../components/Page'
import {Box, Paper} from '@mui/material'
import {Route, useDataForRoute, useRouteData} from '../hooks/useData'
import {useRoute} from '../hooks/useRoute'
import {EntryQuery} from '../models/queryModels'
import {EntryResponse} from '../models/responseModels'

export const entryRoute: Route<EntryQuery, EntryResponse> = {
  path: 'uploads/:uploadsId/entries/:entryId',
  query: {
    entry_name: '*',
    archive: {
      material: '*',
    },
  },
  component: EntryPage,
}

function Card({children}: PropsWithChildren) {
  return (
    <Paper>
      <Box padding={2}>{children}</Box>
    </Paper>
  )
}

function MaterialCard() {
  const query = useMemo(
    () =>
      ({
        archive: {
          material: '*',
        },
      } as EntryQuery), // TODO is the as EntryQuery really necessary
    [],
  )
  const data = useDataForRoute(query, entryRoute)

  if (!data) {
    return <Card>loading..</Card>
  }

  return <Card>{JSON.stringify(data)}</Card>
}

function EntryPage() {
  const {
    params: {entryId},
  } = useRoute()
  const {entry_name} = useRouteData(entryRoute)

  return (
    <Page title={(entry_name || entryId) as string}>
      <MaterialCard />
    </Page>
  )
}
