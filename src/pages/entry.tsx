import {PropsWithChildren, useMemo} from 'react'
import Page from '../components/Page'
import {Box, Paper} from '@mui/material'
import {Route, useDataForRoute, useRouteData} from '../hooks/useData'
import {useRoute} from '../hooks/useRoute'
import {EntryResponse} from '../models/responseModels'
import {EntryRequest} from '../models/requestModels'

export const entryRoute: Route<EntryRequest, EntryResponse> = {
  path: 'uploads/:uploadsId/entries/:entryId',
  query: {
    mainfile_path: '*',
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
      } as EntryRequest), // TODO is the as EntryQuery really necessary
    [],
  )
  const data = useDataForRoute(query, entryRoute)

  if (!data) {
    return <Card>loading..</Card>
  }

  return <Card>{JSON.stringify(data?.archive?.material)}</Card>
}

export function EntryPage() {
  const {
    params: {entryId},
  } = useRoute()
  const {mainfile_path} = useRouteData(entryRoute)

  return (
    <Page title={(mainfile_path || entryId) as string}>
      <MaterialCard />
    </Page>
  )
}
