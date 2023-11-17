import {Box, Paper} from '@mui/material'
import {PropsWithChildren, useMemo} from 'react'

import NavItem from '../../components/navigation/NavItem'
import {TreeNavigation} from '../../components/navigation/TreeNavigation'
import Page from '../../components/page/Page'
import Outlet from '../../components/routing/Outlet'
import useDataForRoute from '../../components/routing/useDataForRoute'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {EntryRequest} from '../../models/requestModels'
import {EntryResponse} from '../../models/responseModels'
import entryRoute from './entryRoute'

function ArchiveTreeNavigation() {
  const entryData = useRouteData<EntryRequest, EntryResponse>()
  return (
    <TreeNavigation
      initialData={entryData.archive || {}}
      request={{'*': '*'}}
      expandable={(item) => item.m_is === 'MSection'}
      path='archive'
    />
  )
}

export default function EntryPage() {
  const {
    params: {entryId},
  } = useRoute()
  const {mainfile_path} = useRouteData<EntryRequest, EntryResponse>()

  return (
    <Page
      fullwidth
      title={(mainfile_path || entryId) as string}
      navigation={
        <NavItem label='data' selected expanded expandable>
          <ArchiveTreeNavigation />
        </NavItem>
      }
    >
      <MaterialCard />
      <Outlet />
    </Page>
  )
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
  const data = useDataForRoute({request, route: entryRoute})

  if (!data) {
    return <Card>loading..</Card>
  }

  return <Card>{JSON.stringify(data?.archive?.material)}</Card>
}
