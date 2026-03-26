import {Alert, Grid} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {memo, useMemo} from 'react'

import {getAppsQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import PinPlaceholder from '../../components/misc/PinPlaceholder'
import {AppIcon, PinIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {PageHeader} from '../../components/page/PageHeader'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'
import {AppModel} from '../../hooks/useApp'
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
  const [pinnedAppIds, togglePinnedApp] =
    useUserStoragePinned('apps.pinned')

  const appsArray = useMemo(() => Object.values(data || {}), [data])
  const pinnedAppsArray = useMemo(() => {
    if (!data) return []
    return pinnedAppIds.map((id) => data[id]).filter(Boolean)
  }, [data, pinnedAppIds])

  return (
    <Page>
      <PageHeader
        value='Apps'
        subtitle='Apps are used to search NOMAD entries. Each app has a customized search interface targeting specific type of entries.'
      />
      <PageContent>
        {isPending ? null : (
          <>
            {error && <Alert severity='error'>{error.message}</Alert>}

            <PageActions
              icon={<PinIcon color='primary' />}
              title='Pinned Apps'
            />
            {pinnedAppsArray.length === 0 ? (
              <PinPlaceholder
                height={195}
                title='Pinned apps will appear here'
              />
            ) : (
              <PinnedApps
                pinnedApps={pinnedAppsArray}
                togglePinnedApp={togglePinnedApp}
              />
            )}
            <PageActions
              sx={{mt: 2}}
              icon={<AppIcon color='primary' />}
              title='All Apps'
            />
            <AppsTable
              apps={appsArray}
              pinnedAppIds={pinnedAppIds}
              togglePinnedApp={togglePinnedApp}
            />
          </>
        )}
      </PageContent>
    </Page>
  )
})

export default AppsPage
