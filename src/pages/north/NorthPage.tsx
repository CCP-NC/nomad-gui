import {Box, Grid} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {memo, useMemo} from 'react'

import {getNorthToolsOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {NORTHIcon} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import {PinnedNORTHToolProps} from '../../components/north/PinnedNORTHTool'
import PinnedNORTHTools from '../../components/north/PinnedNORTHTools'
import RecentNORTHTools from '../../components/north/RecentNORTHTools'
import ToolsTable from '../../components/north/ToolsTable'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'
import {useNorthTools} from '../../hooks/useNorthTools'
import {useTools} from '../../hooks/useTools'

const NorthPage = memo(function NorthPage() {
  const api = useApi()
  const {data: tools} = useSuspenseQuery(getNorthToolsOptions(api))
  useNorthTools(tools)
  const {pageVariant} = useSelect()
  const {data: allTools} = useTools()
  const [pinnedToolIds, togglePinnedTool] =
    useUserStoragePinned<PinnedNORTHToolProps>('north.pinned')

  const toolsArray = useMemo(() => {
    if (!allTools) return []
    return Object.values(allTools).map((data) => ({
      ...data,
    }))
  }, [allTools])

  const pinnedIds = useMemo(
    () => pinnedToolIds.map((item) => item.id),
    [pinnedToolIds],
  )

  return (
    <Page variant={pageVariant}>
      <PageHeader
        title={<PageHeaderValueTitle value='NOMAD Remote Tools Hub (NORTH)' />}
        subtitle='
            NORTH allows you to run pre-configured applications directly on the
            server. With NORTH you can access, analyze, and create data directly
            in your projects, using your favorite tools, no setup required.
          '
      />
      <PageContent>
        <Grid container rowSpacing={0} columnSpacing={2}>
          <Grid size={{xs: 12, md: 6}}>
            <PinnedNORTHTools />
          </Grid>
          <Grid size={{xs: 12, md: 6}}>
            <RecentNORTHTools />
          </Grid>
        </Grid>

        <PageActions icon={<NORTHIcon color='primary' />} title='All Tools' />

        <Box sx={{mt: 2}}>
          <ToolsTable
            tools={toolsArray}
            pinnedToolIds={pinnedIds}
            togglePinnedTool={togglePinnedTool}
          />
        </Box>
      </PageContent>
    </Page>
  )
})

export default NorthPage
