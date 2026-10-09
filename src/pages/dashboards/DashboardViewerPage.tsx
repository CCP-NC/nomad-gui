import {Box, IconButton, Tooltip, Typography} from '@mui/material'
import {useParams} from '@tanstack/react-router'
import {useEffect, useMemo} from 'react'

import {OpenInNewIcon} from '../../components/misc/icons'
import {RecentItemProps} from '../../components/navigation/RecentItems'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {PageHeader, PageHeaderValueTitle} from '../../components/page/PageHeader'
import useRecent from '../../components/userStorage/useUserStorageRecent'
import {DashboardInfo, useDashboards} from '../../hooks/useDashboards'

export default function DashboardViewerPage() {
  const {dashboardId} = useParams({from: '/dashboards/$dashboardId'})
  const {data: dashboards} = useDashboards()
  const {add} = useRecent<RecentItemProps>('dashboards.recent')

  const dashboard = useMemo<DashboardInfo | undefined>(
    () => dashboards.find((d) => d.id_url_safe === dashboardId),
    [dashboards, dashboardId],
  )

  useEffect(() => {
    if (dashboard) {
      add(dashboardId, {
        id: dashboardId,
        title: dashboard.name || dashboard.id!,
        path: `/dashboards/${dashboardId}`,
        lastVisited: new Date(),
      })
    }
  }, [add, dashboardId, dashboard])

  if (!dashboard) {
    return (
      <Page>
        <PageHeader title={<PageHeaderValueTitle value='Dashboard Viewer' />} />
        <Box sx={{p: 3}}>
          <Typography>Dashboard not found.</Typography>
        </Box>
      </Page>
    )
  }

  return (
    <Page fullHeight sx={{pt: 2}}>
      <PageHeader
        title={
          <PageHeaderValueTitle value={dashboard.name ?? 'Dashboard Viewer'} />
        }
        subtitle={dashboard.description ?? undefined}
        actions={
          <Tooltip title='Open in new tab'>
            <IconButton
              aria-label='open in new tab'
              onClick={() =>
                window.open(dashboard.url, '_blank', 'noopener,noreferrer')
              }
            >
              <OpenInNewIcon />
            </IconButton>
          </Tooltip>
        }
      />
      <PageContent
        fullHeight
        sx={{
          display: 'flex',
          flexDirection: 'column',
          py: {xs: 1, sm: 2},
          minHeight: 0,
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
            minHeight: 0,
            width: '100%',
            bgcolor: 'background.paper',
            border: 1,
            borderColor: 'divider',
            borderRadius: {xs: 0, sm: 1},
            overflow: 'hidden',
            display: 'flex',
          }}
        >
          <iframe
            title={dashboard.name ?? 'Dashboard'}
            src={dashboard.url}
            style={{flex: 1, width: '100%', height: '100%', border: 'none'}}
            sandbox='allow-scripts allow-forms allow-same-origin allow-popups allow-downloads'
          />
        </Box>
      </PageContent>
    </Page>
  )
}
