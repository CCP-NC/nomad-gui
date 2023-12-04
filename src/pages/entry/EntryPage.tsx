import {Box, Paper} from '@mui/material'
import {PropsWithChildren, useMemo} from 'react'

import TreeNav, {TreeNavProps} from '../../components/navigation/TreeNav'
import Page from '../../components/page/Page'
import Outlet from '../../components/routing/Outlet'
import useDataForRoute from '../../components/routing/useDataForRoute'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {EntryRequest} from '../../models/requestModels'
import {EntryResponse} from '../../models/responseModels'
import {JSONObject} from '../../utils/types'
import entryRoute from './entryRoute'

export type ArchiveNavItemProps = Pick<TreeNavProps, 'expanded' | 'label'>

function ArchiveTreeNavigation({...treeNavProps}: ArchiveNavItemProps) {
  const request = useMemo(() => ({'*': '*'} as JSONObject), [])
  return (
    <TreeNav
      path='archive'
      variant='menuItem'
      icon={undefined}
      request={request}
      expandable
      getChildProps={(data) => ({
        expandable: data.m_is === 'MSection',
        variant: 'treeNode',
      })}
      {...treeNavProps}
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
      navigation={<ArchiveTreeNavigation label='data' expanded />}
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
  const {data} = useDataForRoute({request, route: entryRoute})

  if (!data) {
    return <Card>loading..</Card>
  }

  return <Card>{JSON.stringify(data?.archive?.material)}</Card>
}
