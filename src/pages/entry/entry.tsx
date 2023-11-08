import {Box, Paper} from '@mui/material'
import {PropsWithChildren, useMemo} from 'react'

import NavItem from '../../components/navigation/NavItem'
import {TreeNavigation} from '../../components/navigation/TreeNavigation'
import Page from '../../components/page/Page'
import {useDataForRoute, useRouteData} from '../../hooks/useData'
import {Outlet, Route, useRoute} from '../../hooks/useRoute'
import {EntryRequest, MSectionRequest} from '../../models/requestModels'
import {EntryResponse, MSectionResponse} from '../../models/responseModels'
import {DetailView} from './DetailView'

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
    // eslint-disable-next-line react-hooks/rules-of-hooks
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
