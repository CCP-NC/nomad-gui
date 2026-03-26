import {Box, Grid} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {memo, useMemo} from 'react'

import useApi from '../../api/useApi'
import PinPlaceholder from '../../components/misc/PinPlaceholder'
import {NORTHIcon, PinIcon} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import {NorthToolCard} from '../../components/north/NorthToolCard'
import ToolsTable from '../../components/north/ToolsTable'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {PageHeader} from '../../components/page/PageHeader'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'
import {Tool, useNorthTools} from '../../hooks/useNorthTools'
import {getNORTHQuery, useTools} from '../../hooks/useTools'

type PinnedToolsProps = {
  pinnedTools: Tool[]
  togglePinnedTool: (id: string) => void
}

function PinnedTools({pinnedTools, togglePinnedTool}: PinnedToolsProps) {
  return (
    <Grid container spacing={2}>
      {pinnedTools.map((tool) => (
        <Grid key={tool.name} size={{xs: 12, sm: 6, md: 4, lg: 3}}>
          <NorthToolCard
            toolName={tool.name}
            onPin={() => togglePinnedTool(tool.name)}
          />
        </Grid>
      ))}
    </Grid>
  )
}

const NorthPage = memo(function NorthPage() {
  const api = useApi()
  const {data: tools} = useSuspenseQuery(getNORTHQuery(api))
  useNorthTools(tools)
  const {pageVariant} = useSelect()
  const {data: allTools} = useTools()
  const [pinnedToolIds, togglePinnedTool] = useUserStoragePinned(
    'global.pinned-northTools',
  )

  const toolsArray = useMemo(() => {
    if (!allTools) return []
    return Object.values(allTools).map((data) => ({
      ...data,
    }))
  }, [allTools])

  const pinnedTools = useMemo(() => {
    return pinnedToolIds
      .map((id) => toolsArray.find((t) => t.name === id))
      .filter(Boolean)
  }, [pinnedToolIds, toolsArray])

  return (
    <Page variant={pageVariant}>
      <PageHeader
        value='NOMAD Remote Tools Hub (NORTH)'
        subtitle='
            NORTH allows you to run pre-configured applications directly on the
            server. With NORTH you can access, analyze, and create data directly
            in your projects, using your favorite tools, no setup required.
          '
      />
      <PageContent>
        <PageActions icon={<PinIcon color='primary' />} title='Pinned Tools' />
        {pinnedTools.length === 0 ? (
          <PinPlaceholder height={195} title='Pinned tools will appear here' />
        ) : (
          <PinnedTools
            pinnedTools={pinnedTools as Tool[]}
            togglePinnedTool={togglePinnedTool}
          />
        )}

        <PageActions
          sx={{mt: 2}}
          icon={<NORTHIcon color='primary' />}
          title='All Tools'
        />

        <Box sx={{mt: 2}}>
          <ToolsTable
            tools={toolsArray}
            pinnedToolIds={pinnedToolIds}
            togglePinnedTool={togglePinnedTool}
          />
        </Box>
      </PageContent>
    </Page>
  )
})

export default NorthPage
