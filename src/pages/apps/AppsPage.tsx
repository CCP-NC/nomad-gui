import {Alert, Box, Chip, Grid} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {memo, useMemo, useState} from 'react'

import {getAppsOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {PinnedAppProps} from '../../components/apps/PinnedApp'
import PinnedApps from '../../components/apps/PinnedApps'
import RecentApps from '../../components/apps/RecentApps'
import GridView from '../../components/grid/GridView'
import ListView from '../../components/list/ListView'
import SearchField from '../../components/misc/SearchField'
import ViewModeToggle, {ViewMode} from '../../components/misc/ViewModeToggle'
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
import {AppModel} from '../../hooks/useApp'
import AppCard from './AppCard'
import AppListItem from './AppListItem'

const AppsPage = memo(function AppsPage() {
  const api = useApi()
  const {data, error} = useSuspenseQuery(getAppsOptions(api))
  const storageEnabled = useUserStorageEnabled()
  const [pinnedApps, togglePinnedApp] =
    useUserStoragePinned<PinnedAppProps>('apps.pinned')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>(
    undefined,
  )

  const sortedApps = useMemo(
    () =>
      Object.values(data || {}).sort(
        (a, b) =>
          a.category.localeCompare(b.category) ||
          a.label.localeCompare(b.label),
      ),
    [data],
  )

  const categories = useMemo(
    () =>
      Array.from(new Set(sortedApps.map((app) => app.category))).sort((a, b) =>
        a.localeCompare(b),
      ),
    [sortedApps],
  )

  const filteredApps = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase()
    return sortedApps.filter((app) => {
      if (categoryFilter && app.category !== categoryFilter) {
        return false
      }
      if (needle) {
        return [app.label, app.category, app.description]
          .filter((text): text is string => Boolean(text))
          .some((text) => text.toLowerCase().includes(needle))
      }
      return true
    })
  }, [sortedApps, searchTerm, categoryFilter])

  const pinnedAppIds = useMemo(
    () => pinnedApps.map((app) => app.id),
    [pinnedApps],
  )

  const handlePinToggle = (app: AppModel) => {
    togglePinnedApp({id: app.id, title: app.label, path: `/apps/${app.path}`})
  }

  return (
    <Page>
      <PageHeader
        title={<PageHeaderValueTitle value='Apps' />}
        subtitle='Apps are used to search NOMAD entries. Each app has a customized search interface targeting specific type of entries.'
      />
      <PageContent>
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

        <PageActions
          icon={<AppIcon color='primary' />}
          title='All Apps'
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
            left: (
              <Box sx={{display: 'flex', gap: 1, flexWrap: 'wrap'}}>
                {categories.map((category) => {
                  const selected = categoryFilter === category
                  return (
                    <Chip
                      key={category}
                      label={category}
                      onClick={() =>
                        setCategoryFilter(selected ? undefined : category)
                      }
                      color={selected ? 'primary' : 'default'}
                      variant={selected ? 'filled' : 'outlined'}
                      sx={{borderRadius: 10}}
                    />
                  )
                })}
              </Box>
            ),
          }}
        />

        {viewMode === 'grid' ? (
          <GridView
            data={filteredApps}
            getKey={(app) => app.id}
            sx={{mt: 2}}
            render={(app) => (
              <AppCard
                app={app}
                pinned={pinnedAppIds.includes(app.id)}
                onPin={() => handlePinToggle(app)}
              />
            )}
          />
        ) : (
          <ListView
            data={filteredApps}
            getKey={(app) => app.id}
            sx={{mt: 2}}
            render={(app) => (
              <AppListItem
                app={app}
                pinned={pinnedAppIds.includes(app.id)}
                onPin={() => handlePinToggle(app)}
              />
            )}
          />
        )}
      </PageContent>
    </Page>
  )
})

export default AppsPage
