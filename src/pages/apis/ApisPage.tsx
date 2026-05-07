import {Grid} from '@mui/material'
import {memo, useMemo} from 'react'

import {PinnedApiProps} from '../../components/apis/PinnedApi'
import PinnedApis from '../../components/apis/PinnedApis'
import RecentApis from '../../components/apis/RecentApis'
import {ApiIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {PageHeader, PageHeaderValueTitle} from '../../components/page/PageHeader'
import {useUserStorageEnabled} from '../../components/userStorage/useUserStorage'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'
import {useInfo} from '../../hooks/useInfo'
import {APIEntryPoint} from '../../models/configModels'
import ApisTable from './ApisTable'

const ApisPage = memo(function ApisPage() {
  const info = useInfo()
  const data = useMemo(() => {
    const entryPoints = info?.data?.plugin_entry_points
    if (!entryPoints) return {}
    return (
      Object.values(entryPoints)
        // We don't show the native NOMAD GUI API in the list
        .filter(
          (plugin: APIEntryPoint) =>
            plugin.entry_point_type === 'api' &&
            plugin.id != 'nomad_gui.apis:gui_api',
        )
        .reduce((acc: Record<string, APIEntryPoint>, plugin: APIEntryPoint) => {
          acc[plugin.id!] = plugin
          return acc
        }, {})
    )
  }, [info])
  const storageEnabled = useUserStorageEnabled()
  const [pinnedApis, togglePinnedApi] =
    useUserStoragePinned<PinnedApiProps>('apis.pinned')

  const apisArray = useMemo(() => Object.values(data || {}), [data])
  const pinnedApiIds = useMemo(
    () => pinnedApis.map((api) => api.id),
    [pinnedApis],
  )

  return (
    <Page>
      <PageHeader
        title={<PageHeaderValueTitle value='APIs' />}
        subtitle='APIs allow you to access and interact with NOMAD data programmatically. Here you can find all the APIs available in this NOMAD instance.'
      />
      <PageContent>
        {storageEnabled && (
          <Grid container rowSpacing={0} columnSpacing={2}>
            <Grid size={{xs: 12, md: 6}}>
              <PinnedApis />
            </Grid>
            <Grid size={{xs: 12, md: 6}}>
              <RecentApis />
            </Grid>
          </Grid>
        )}

        <PageActions icon={<ApiIcon color='primary' />} title='All APIs' />
        <ApisTable
          apis={apisArray}
          pinnedApiIds={pinnedApiIds}
          togglePinnedApi={togglePinnedApi}
        />
      </PageContent>
    </Page>
  )
})

export default ApisPage
