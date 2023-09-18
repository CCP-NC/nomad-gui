import {Box, Paper} from '@mui/material'
import {PropsWithChildren, useMemo} from 'react'
import Page from '../components/page/Page'
import {useDataForRoute, useRouteData} from '../hooks/useData'
import {Route, useRoute} from '../hooks/useRoute'
import {EntryRequest} from '../models/requestModels'
import {EntryResponse} from '../models/responseModels'

export const entryRoute: Route<EntryRequest, EntryResponse> = {
  path: 'uploads/:uploadsId/entries/:entryId',
  request: {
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
  const request = useMemo(
    () =>
      ({
        archive: {
          material: '*',
        },
      } as EntryRequest), // TODO is the as EntryQuery really necessary
    [],
  )
  const data = useDataForRoute(request, entryRoute)

  if (!data) {
    return <Card>loading..</Card>
  }

  return <Card>{JSON.stringify(data?.archive?.material)}</Card>
}

export function EntryPage() {
  const {
    params: {entryId},
  } = useRoute()
  const {mainfile_path} = useRouteData<EntryRequest, EntryResponse>()

  return (
    <Page title={(mainfile_path || entryId) as string}>
      <MaterialCard />
    </Page>
  )
}
