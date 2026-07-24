import {Box, Grid} from '@mui/material'
import {memo, useMemo, useState} from 'react'

import {PinnedApiProps} from '../../components/apis/PinnedApi'
import PinnedApis from '../../components/apis/PinnedApis'
import RecentApis from '../../components/apis/RecentApis'
import ListView from '../../components/list/ListView'
import SearchField from '../../components/misc/SearchField'
import {ApiIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import {useUserStorageEnabled} from '../../components/userStorage/useUserStorage'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'
import {useApiEntryPoints} from '../../hooks/useApiEntryPoints'
import {APIEntryPoint} from '../../models/configModels'
import ApiListItem from './ApiListItem'

const ApisPage = memo(function ApisPage() {
  const data = useApiEntryPoints()
  const storageEnabled = useUserStorageEnabled()
  const [pinnedApis, togglePinnedApi] =
    useUserStoragePinned<PinnedApiProps>('apis.pinned')
  const [searchTerm, setSearchTerm] = useState('')

  const sortedApis = useMemo(
    () =>
      Object.values(data || {}).sort((a, b) =>
        (b.name ?? b.id ?? '').localeCompare(a.name ?? a.id ?? ''),
      ),
    [data],
  )

  const filteredApis = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase()
    if (!needle) return sortedApis
    return sortedApis.filter((api) =>
      [api.name, api.id, api.description]
        .filter((text): text is string => Boolean(text))
        .some((text) => text.toLowerCase().includes(needle)),
    )
  }, [sortedApis, searchTerm])

  const pinnedApiIds = useMemo(
    () => pinnedApis.map((api) => api.id),
    [pinnedApis],
  )

  const handlePinToggle = (api: APIEntryPoint) => {
    togglePinnedApi({id: api.id!, title: api.name || api.id!})
  }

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

        <PageActions
          icon={<ApiIcon color='primary' />}
          title='All APIs'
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
              </Box>
            ),
          }}
        />

        <ListView
          data={filteredApis}
          getKey={(api) => api.id!}
          sx={{mt: 2}}
          render={(api) => (
            <ApiListItem
              api={api}
              pinned={pinnedApiIds.includes(api.id!)}
              onPin={() => handlePinToggle(api)}
            />
          )}
        />
      </PageContent>
    </Page>
  )
})

export default ApisPage
