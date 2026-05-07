import {Box, IconButton, Tooltip, Typography} from '@mui/material'
import {useParams} from '@tanstack/react-router'
import {useEffect, useMemo} from 'react'

import {OpenInNewIcon} from '../../components/misc/icons'
import {RecentItemProps} from '../../components/navigation/RecentItems'
import Page from '../../components/page/Page'
import {PageHeader, PageHeaderValueTitle} from '../../components/page/PageHeader'
import useRecent from '../../components/userStorage/useUserStorageRecent'
import config from '../../config'
import {useInfo} from '../../hooks/useInfo'
import {APIEntryPoint} from '../../models/configModels'

function getApiUrl(prefix: string): string {
  const basePath = config.services.api_base_path?.replace(/\/+$/, '') ?? ''
  return `${basePath}/${prefix}`
}

export default function ApiViewerPage() {
  const {apiId} = useParams({from: '/apis/$apiId'})
  const info = useInfo()
  const {add} = useRecent<RecentItemProps>('apis.recent')

  const api = useMemo<APIEntryPoint | undefined>(() => {
    const entryPoints = info?.data?.plugin_entry_points
    if (!entryPoints) return undefined
    return Object.values(entryPoints).find(
      (ep: APIEntryPoint) =>
        ep.entry_point_type === 'api' && ep.id_url_safe === apiId,
    )
  }, [info, apiId])

  const apiUrl = useMemo(
    () => (api?.prefix ? getApiUrl(api.prefix) : undefined),
    [api],
  )

  useEffect(() => {
    if (api) {
      const basePath = `/apis/${apiId}`
      add(apiId, {
        id: apiId,
        title: api.name || apiId,
        path: basePath,
        lastVisited: new Date(),
      })
    }
  }, [add, apiId, api])

  if (!api || !apiUrl) {
    return (
      <Page>
        <PageHeader
          title={<PageHeaderValueTitle value='API Viewer' />}
        />
        <Box sx={{p: 3}}>
          <Typography>API not found.</Typography>
        </Box>
      </Page>
    )
  }

  return (
    <Page fullHeight>
      <PageHeader
        title={<PageHeaderValueTitle value={api.name ?? 'API Viewer'} />}
        subtitle={api.description}
        actions={
          <Tooltip title='Open in new tab'>
            <IconButton
              aria-label='open in new tab'
              onClick={() =>
                window.open(apiUrl, '_blank', 'noopener,noreferrer')
              }
            >
              <OpenInNewIcon />
            </IconButton>
          </Tooltip>
        }
      />
      <Box sx={{flexGrow: 1, minHeight: 0, width: '100%'}}>
        <iframe
          title={api.name ?? 'API'}
          src={apiUrl}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
          }}
        />
      </Box>
    </Page>
  )
}
