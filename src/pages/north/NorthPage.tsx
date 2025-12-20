import {Box, Grid} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useMemo, useState} from 'react'
import {memo} from 'react'

import PinPlaceholder from '../../components/misc/PinPlaceholder'
import SearchField from '../../components/misc/SearchField'
import useSelect from '../../components/navigation/useSelect'
import {NorthToolCard} from '../../components/north/NorthToolCard'
import ToolsTable from '../../components/north/ToolsTable'
import Page, {PageTitle} from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import useApi from '../../hooks/useApi'
import {Tool, useNorthTools} from '../../hooks/useNorthTools'
import usePinned from '../../hooks/usePinned'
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
  const [globalFilter, setGlobalFilter] = useState('')
  const [pinnedToolIds, togglePinnedTool] = usePinned('northTools')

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
    <Page
      variant={pageVariant}
      title='NOMAD Remote Tools Hub (NORTH)'
      subtitle='
          NORTH allows you to run pre-configured applications directly on the
          server. With NORTH you can access, analyze, and create data directly
          in your projects, using your favorite tools, no setup required.
        '
    >
      <PageTitle variant='h2' sx={{mt: 2}}>
        Pinned Tools
      </PageTitle>
      {pinnedTools.length === 0 ? (
        <PinPlaceholder height={195} title='Pinned tools will appear here' />
      ) : (
        <PinnedTools
          pinnedTools={pinnedTools as Tool[]}
          togglePinnedTool={togglePinnedTool}
        />
      )}

      <TableActions
        sx={{mt: 2}}
        title={
          <PageTitle variant='h2' sx={{mt: 0, mb: 0}}>
            Available Tools
          </PageTitle>
        }
        search={
          <SearchField
            placeholder='Search tools'
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
            onClear={() => setGlobalFilter('')}
          />
        }
      />

      <Box sx={{mt: 2}}>
        <ToolsTable
          tools={toolsArray}
          pinnedToolIds={pinnedToolIds}
          togglePinnedTool={togglePinnedTool}
          globalFilter={globalFilter}
        />
      </Box>
    </Page>
  )
})

export default NorthPage
