import {PropsWithChildren, useMemo} from 'react'
import Page from '../components/Page'
import {Box, Paper} from '@mui/material'
import {Route} from '../utils/api'
import {useDataForRoute} from '../hooks/useData'
import {useRoute} from '../hooks/useRoute'

export const entryRoute: Route = {
  path: 'uploads/:uploadsId/entries/:entryId',
  query: {
    entry_name: '*',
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
    () => ({
      archive: {
        material: '*',
      },
    }),
    [],
  )
  const data = useDataForRoute(query)

  if (!data) {
    return <Card>loading..</Card>
  }

  return <Card>{JSON.stringify(data)}</Card>
}

function EntryPage() {
  const {
    data,
    params: {entryId},
  } = useRoute()

  return (
    <Page title={(data?.entry_name || entryId) as string}>
      <MaterialCard />
    </Page>
  )
}
