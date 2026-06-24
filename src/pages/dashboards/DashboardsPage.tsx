import {Grid} from '@mui/material'
import {useEffect} from 'react'

import {PinnedDashboardProps} from '../../components/dashboards/PinnedDashboard'
import PinnedDashboards from '../../components/dashboards/PinnedDashboards'
import RecentDashboards from '../../components/dashboards/RecentDashboards'
import {WebIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'
import {useDashboards} from '../../hooks/useDashboards'
import DashboardsTable from './DashboardsTable'

function DashboardsPage() {
  const {data: dashboards, error} = useDashboards()
  const {showError} = useSnackbar()
  const [pinned, togglePinned] =
    useUserStoragePinned<PinnedDashboardProps>('dashboards.pinned')

  const pinnedIds = pinned.map((item) => item.id)

  useEffect(() => {
    if (error) showError(error)
  }, [error, showError])

  return (
    <Page>
      <PageHeader
        title={<PageHeaderValueTitle value='Dashboards' />}
        subtitle='Custom web interfaces defined in plugins. Enable rich, data-driven workflows without leaving the platform.'
      />
      <PageContent>
        <Grid container rowSpacing={0} columnSpacing={2}>
          <Grid size={{xs: 12, md: 6}}>
            <PinnedDashboards />
          </Grid>
          <Grid size={{xs: 12, md: 6}}>
            <RecentDashboards />
          </Grid>
        </Grid>

        <PageActions
          icon={<WebIcon color='primary' />}
          title='All dashboards'
        />

        <DashboardsTable
          dashboards={dashboards}
          pinnedDashboardIds={pinnedIds}
          togglePinnedDashboard={togglePinned}
        />
      </PageContent>
    </Page>
  )
}

export default DashboardsPage
