import {Grid} from '@mui/material'
import {useMemo} from 'react'
import {memo} from 'react'

import PinPlaceholder from '../../components/misc/PinPlaceholder'
import {AppIcon, PinIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {PageHeader} from '../../components/page/PageHeader'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'
import {useInfo} from '../../hooks/useInfo'
import {APIEntryPoint} from '../../models/configModels'
import ApiCard from './ApiCard'
import ApisTable from './ApisTable'

type PinnedApisProps = {
  pinnedApis: APIEntryPoint[]
  togglePinnedApis: (id: string) => void
}

function PinnedApis(props: PinnedApisProps) {
  const {pinnedApis, togglePinnedApis} = props

  return (
    <Grid container spacing={2}>
      {pinnedApis.map((api) => (
        <Grid key={api.id} size={{xs: 12, sm: 6, md: 4, lg: 3}}>
          <ApiCard
            key={api.id}
            api={api}
            pinned={true}
            onPin={() => togglePinnedApis(api.id!)}
          />
        </Grid>
      ))}
    </Grid>
  )
}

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
  const [pinnedApiIds, togglePinnedApiIds] =
    useUserStoragePinned('apis.pinned')

  const apisArray = useMemo(() => Object.values(data || {}), [data])
  const pinnedApisArray = useMemo(() => {
    if (!data) return []
    return pinnedApiIds.map((id) => data[id]).filter(Boolean)
  }, [data, pinnedApiIds])

  return (
    <Page>
      <PageHeader
        value='APIs'
        subtitle='APIs allow you to access and interact with NOMAD data programmatically. Here you can find all the APIs available in this NOMAD instance.'
      />
      <PageContent>
        <PageActions icon={<PinIcon color='primary' />} title='Pinned APIs' />
        {pinnedApisArray.length === 0 ? (
          <PinPlaceholder height={195} title='Pinned APIs will appear here' />
        ) : (
          <PinnedApis
            pinnedApis={pinnedApisArray}
            togglePinnedApis={togglePinnedApiIds}
          />
        )}
        <PageActions
          sx={{mt: 2}}
          icon={<AppIcon color='primary' />}
          title='All APIs'
        />
        <ApisTable
          apis={apisArray}
          pinnedApiIds={pinnedApiIds}
          togglePinnedApi={togglePinnedApiIds}
        />
      </PageContent>
    </Page>
  )
})

export default ApisPage
