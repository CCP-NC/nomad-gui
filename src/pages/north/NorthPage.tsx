import {Box, Grid2 as Grid, Typography} from '@mui/material'
import {useMemo, useState} from 'react'
import {memo} from 'react'

import SearchField from '../../components/misc/SearchField'
import useSelect from '../../components/navigation/useSelect'
import {NorthToolCard} from '../../components/north/NorthToolCard'
import ToolsTable from '../../components/north/ToolsTable'
import Page, {PageTitle} from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import {NorthToolsProvider} from '../../hooks/NorthToolsProvider'
import {Tool} from '../../hooks/useNorthTools'
import usePinned from '../../hooks/usePinned'
import {useTools} from '../../hooks/useTools'

type PinnedToolsProps = {
  pinnedTools: Tool[]
  togglePinnedTool: (id: string) => void
}

function PinnedToolsPlaceholder() {
  return (
    <Box
      sx={{
        border: '1px dashed',
        borderColor: 'divider',
        borderRadius: 2,
        p: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 300,
        backgroundColor: 'background.default',
        backgroundImage: (theme) =>
          `radial-gradient(${theme.palette.background.highlight} 2px, transparent 1px)`,
        backgroundSize: '20px 20px',
        mt: 1,
      }}
    >
      <Typography>Pinned tools will appear here.</Typography>
    </Box>
  )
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
    <NorthToolsProvider tools={allTools || {}}>
      <Page variant={pageVariant} title='NOMAD Remote Tools Hub (NORTH)'>
        <Typography>
          NORTH allows you to run pre-configured applications directly on the
          server. With NORTH you can access, analyze, and create data directly
          in your uploads, using your favorite tools, no setup required.
        </Typography>
        <Typography>
          This page shows all available tools. It also shows which tools are
          already running for you. For each tool each user can only run one
          instance at a time. Some tools can also be launched from the file
          browser in your uploads, depending on file types.
        </Typography>

        <PageTitle variant='h2' sx={{mt: 2}}>
          Pinned Tools
        </PageTitle>
        {pinnedTools.length === 0 ? (
          <PinnedToolsPlaceholder />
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
    </NorthToolsProvider>
  )
})

export default NorthPage
