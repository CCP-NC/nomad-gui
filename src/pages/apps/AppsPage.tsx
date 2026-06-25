import {Alert, Grid} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {memo, useMemo} from 'react'

import {getAppsOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {PinnedAppProps} from '../../components/apps/PinnedApp'
import PinnedApps from '../../components/apps/PinnedApps'
import RecentApps from '../../components/apps/RecentApps'
import {AppIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import {useUserStorageEnabled} from '../../components/userStorage/useUserStorage'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'
import AppsTable from './AppsTable'

const AppsPage = memo(function AppsPage() {
  const api = useApi()
  const {data, isPending, error} = useSuspenseQuery(getAppsOptions(api))
  const storageEnabled = useUserStorageEnabled()
  const [pinnedApps, togglePinnedApp] =
    useUserStoragePinned<PinnedAppProps>('apps.pinned')

  const appsArray = useMemo(() => Object.values(data || {}), [data])
  const pinnedAppIds = useMemo(
    () => pinnedApps.map((app) => app.id),
    [pinnedApps],
  )

  return (
    <Page>
      <PageHeader
        title={<PageHeaderValueTitle value='Apps' />}
        subtitle='Apps are used to search NOMAD entries. Each app has a customized search interface targeting specific type of entries.'
      />
      <PageContent>
        {isPending ? null : (
          <>
            {error && <Alert severity='error'>{error.message}</Alert>}

            {storageEnabled && (
              <Grid container rowSpacing={0} columnSpacing={2}>
                <Grid size={{xs: 12, md: 6}}>
                  <PinnedApps />
                </Grid>
                <Grid size={{xs: 12, md: 6}}>
                  <RecentApps />
                </Grid>
              </Grid>
            )}

            <PageActions icon={<AppIcon color='primary' />} title='All Apps' />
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
