import {Box, Grid} from '@mui/material'
import {useEffect, useMemo, useState} from 'react'

import {PinnedDashboardProps} from '../../components/dashboards/PinnedDashboard'
import PinnedDashboards from '../../components/dashboards/PinnedDashboards'
import RecentDashboards from '../../components/dashboards/RecentDashboards'
import GridView from '../../components/grid/GridView'
import ListView from '../../components/list/ListView'
import SearchField from '../../components/misc/SearchField'
import ViewModeToggle, {ViewMode} from '../../components/misc/ViewModeToggle'
import {WebIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {useUserStorageEnabled} from '../../components/userStorage/useUserStorage'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'
import {DashboardInfo, useDashboards} from '../../hooks/useDashboards'
import DashboardCard from './DashboardCard'
import DashboardListItem from './DashboardListItem'

function DashboardsPage() {
  const {data: dashboards, error} = useDashboards()
  const {showError} = useSnackbar()
  const storageEnabled = useUserStorageEnabled()
  const [pinned, togglePinned] =
    useUserStoragePinned<PinnedDashboardProps>('dashboards.pinned')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [searchTerm, setSearchTerm] = useState('')

  const pinnedIds = useMemo(() => pinned.map((item) => item.id), [pinned])

  useEffect(() => {
    if (error) showError(error)
  }, [error, showError])

  const sortedDashboards = useMemo(
    () =>
      [...dashboards].sort((a, b) =>
        (a.name ?? a.id ?? '').localeCompare(b.name ?? b.id ?? ''),
      ),
    [dashboards],
  )

  const filteredDashboards = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase()
    return sortedDashboards.filter((dashboard) => {
      if (needle) {
        return [dashboard.name, dashboard.id, dashboard.description]
          .filter((text): text is string => Boolean(text))
          .some((text) => text.toLowerCase().includes(needle))
      }
      return true
    })
  }, [sortedDashboards, searchTerm])

  const handlePinToggle = (dashboard: DashboardInfo) => {
    togglePinned({
      id: dashboard.id!,
      title: dashboard.name || dashboard.id!,
      path: `/dashboard-tools/${dashboard.id_url_safe!}`,
      icon: dashboard.icon,
    })
  }

  return (
    <Page>
      <PageHeader
        title={<PageHeaderValueTitle value='Dashboards' />}
        subtitle='Custom web interfaces defined in plugins. Enable rich, data-driven workflows without leaving the platform.'
      />
      <PageContent>
        {storageEnabled && (
          <Grid container rowSpacing={0} columnSpacing={2}>
            <Grid size={{xs: 12, md: 6}}>
              <PinnedDashboards />
            </Grid>
            <Grid size={{xs: 12, md: 6}}>
              <RecentDashboards />
            </Grid>
          </Grid>
        )}

        <PageActions
          icon={<WebIcon color='primary' />}
          title='All dashboards'
          xs={{
            fullWidth: (
              <Box sx={{display: 'flex', gap: 1, width: '100%'}}>
                <SearchField
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onClear={() => setSearchTerm('')}
                  placeholder='Search'
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: (theme) =>
                        theme.palette.background.paper,
                    },
                  }}
                />
                <ViewModeToggle value={viewMode} onChange={setViewMode} />
              </Box>
            ),
          }}
        />

        {viewMode === 'grid' ? (
          <GridView
            data={filteredDashboards}
            getKey={(dashboard) => dashboard.id!}
            sx={{mt: 2}}
            render={(dashboard) => (
              <DashboardCard
                dashboard={dashboard}
                pinned={pinnedIds.includes(dashboard.id!)}
                onPin={() => handlePinToggle(dashboard)}
              />
            )}
          />
        ) : (
          <ListView
            data={filteredDashboards}
            getKey={(dashboard) => dashboard.id!}
            sx={{mt: 2}}
            render={(dashboard) => (
              <DashboardListItem
                dashboard={dashboard}
                pinned={pinnedIds.includes(dashboard.id!)}
                onPin={() => handlePinToggle(dashboard)}
              />
            )}
          />
        )}
      </PageContent>
    </Page>
  )
}

export default DashboardsPage
