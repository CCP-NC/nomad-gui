import {PropsWithChildren, useMemo} from 'react'
import Page from '../../components/page/Page'
import {useDataForRoute, useRouteData} from '../../hooks/useData'
import {Outlet, Route, useRoute} from '../../hooks/useRoute'
import {EntryRequest, MSectionRequest} from '../../models/requestModels'
import {EntryResponse, MSectionResponse} from '../../models/responseModels'

import {Box, Paper} from '@mui/material'
import {DetailView} from './DetailView'
import {TreeNavigation} from '../../components/tree/TreeNavigation'
import NavMenuItem from '../../components/page/NavMenuItem'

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

export const archiveRoute: Route<MSectionRequest, MSectionResponse> = {
  path: ':name',
  request: {m_request: {directive: 'plain', depth: 1}},
  component: () => {
    const {isLeaf} = useRoute()
    if (!isLeaf) {
      return <Outlet />
    }
    return <DetailView />
  },
}
archiveRoute.children = [archiveRoute]

export const entryRoute: Route<EntryRequest, EntryResponse> = {
  path: 'uploads/:uploadsId/entries/:entryId',
  request: {
    mainfile_path: '*',
    archive: {
      '*': '*',
    },
  },
  component: EntryPage,
  children: [archiveRoute],
}

export function EntryPage() {
  const {
    params: {entryId},
  } = useRoute()
  const {mainfile_path} = useRouteData<EntryRequest, EntryResponse>()

  return (
    <Page
      sx={{'& .NomadPage-navigation': {padding: 0, width: '300px'}}}
      title={(mainfile_path || entryId) as string}
      navigation={
        <NavMenuItem
          label='data'
          selected
          expanded
          expandable
          expandIconPosition='end'
        >
          <ArchiveTreeNavigation />
        </NavMenuItem>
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
