import {Alert, Grid} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useMemo, useState} from 'react'
import {memo} from 'react'

import PinPlaceholder from '../../components/misc/PinPlaceholder'
import SearchField from '../../components/misc/SearchField'
import Page, {PageTitle} from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import useApi from '../../hooks/useApi'
import {AppModel} from '../../hooks/useApp'
import usePinned from '../../hooks/usePinned'
import {getAppsQuery} from '../../queries/queries'
import AppCard from './AppCard'
import AppsTable from './AppsTable'

type PinnedAppsProps = {
  pinnedApps: AppModel[]
  togglePinnedApp: (id: string) => void
}

function PinnedApps(props: PinnedAppsProps) {
  const {pinnedApps, togglePinnedApp} = props

  return (
    <Grid container spacing={2}>
      {pinnedApps.map((app) => (
        <Grid key={app.id} size={{xs: 12, sm: 6, md: 4, lg: 3}}>
          <AppCard
            key={app.id}
            app={app}
            pinned={true}
            onPin={() => togglePinnedApp(app.id)}
          />
        </Grid>
      ))}
    </Grid>
  )
}

const AppsPage = memo(function AppsPage() {
  const api = useApi()
  const {data, isPending, error} = useSuspenseQuery(getAppsQuery(api))
  const [pinnedAppIds, togglePinnedApp] = usePinned('apps')
  const [globalFilter, setGlobalFilter] = useState<string>('')

  const appsArray = useMemo(() => Object.values(data || {}), [data])
  const pinnedAppsArray = useMemo(() => {
    if (!data) return []
    return pinnedAppIds.map((id) => data[id]).filter(Boolean)
  }, [data, pinnedAppIds])

  return (
    <Page>
      <PageTitle subtitle='Apps are used to search NOMAD entries. Each app has a customized search interface targeting specific type of entries.'>
        Apps
      </PageTitle>

      {isPending ? null : (
        <>
          {error && <Alert severity='error'>{error.message}</Alert>}

          <PageTitle variant='h2'>Pinned Apps</PageTitle>
          {pinnedAppsArray.length === 0 ? (
            <PinPlaceholder height={195} title='Pinned apps will appear here' />
          ) : (
            <PinnedApps
              pinnedApps={pinnedAppsArray}
              togglePinnedApp={togglePinnedApp}
            />
          )}
          <TableActions
            sx={{mt: 2}}
            title={
              <PageTitle variant='h2' sx={{mt: 0, mb: 0}}>
                Available Apps
              </PageTitle>
            }
            search={
              <SearchField
                placeholder='Search apps'
                value={globalFilter}
                onChange={(event) => setGlobalFilter(event.target.value)}
                onClear={() => setGlobalFilter('')}
              />
            }
          />
          <AppsTable
            apps={appsArray}
            pinnedAppIds={pinnedAppIds}
            togglePinnedApp={togglePinnedApp}
            globalFilter={globalFilter}
          />
        </>
      )}
    </Page>
  )
})

export default AppsPage
