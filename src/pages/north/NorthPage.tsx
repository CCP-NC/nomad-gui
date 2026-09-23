import {Box, Grid} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useMemo, useState} from 'react'

import {getNorthToolsOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import GridView from '../../components/grid/GridView'
import ListView from '../../components/list/ListView'
import FilterChipGroup, {
  FilterChip,
} from '../../components/misc/FilterChipGroup'
import SearchField from '../../components/misc/SearchField'
import ViewModeToggle, {ViewMode} from '../../components/misc/ViewModeToggle'
import {NORTHIcon} from '../../components/misc/icons'
import NorthToolCard from '../../components/north/NorthToolCard'
import NorthToolListItem, {
  PinnedNorthToolProps,
} from '../../components/north/NorthToolListItem'
import PinnedNORTHTools from '../../components/north/PinnedNORTHTools'
import RecentNORTHTools from '../../components/north/RecentNORTHTools'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'
import {ItemFilters, useFilteredItems} from '../../hooks/useFilteredItems'
import {Tool, useNorthTools} from '../../hooks/useNorthTools'
import {useTools} from '../../hooks/useTools'

const getToolSearchTexts = (tool: Tool) => [
  tool.title,
  tool.name,
  tool.short_description,
  tool.description,
]

function NorthPage() {
  const api = useApi()
  const {data: tools} = useSuspenseQuery(getNorthToolsOptions(api))
  useNorthTools(tools)
  const {data: allTools} = useTools()
  const [pinnedToolIds, togglePinnedTool] =
    useUserStoragePinned<PinnedNorthToolProps>('north.pinned')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [searchTerm, setSearchTerm] = useState('')
  const {toolStates} = useNorthTools()

  const sortedTools = useMemo(() => {
    if (!allTools) return []
    return Object.values(allTools).sort((a, b) =>
      (a.title || a.name).localeCompare(b.title || b.name),
    )
  }, [allTools])

  const [filterValue, setFilterValue] = useState<string>()

  const handleFilterChange = (value: string) => {
    setFilterValue((current) => (current === value ? undefined : value))
  }

  const filters: ItemFilters<Tool> = filterValue
    ? {state: (tool) => toolStates[tool.name]?.state === filterValue}
    : {}

  const filteredTools = useFilteredItems({
    items: sortedTools,
    searchTerm,
    getSearchTexts: getToolSearchTexts,
    filters,
  })

  const pinnedIds = useMemo(
    () => pinnedToolIds.map((item) => item.id),
    [pinnedToolIds],
  )

  const handlePinToggle = (toolName: string, title: string) => {
    togglePinnedTool({id: toolName, title})
  }

  return (
    <Page>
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

        <PageActions
          icon={<NORTHIcon color='primary' />}
          title='All Tools'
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
              <FilterChipGroup
                value={filterValue}
                onChange={handleFilterChange}
              >
                <FilterChip value='running' label='Running' />
                <FilterChip value='stopped' label='Stopped' />
              </FilterChipGroup>
            ),
          }}
        />

        {viewMode === 'grid' ? (
          <GridView
            data={filteredTools}
            getKey={(tool) => tool.name}
            sx={{mt: 2}}
            render={(tool) => (
              <NorthToolCard
                toolName={tool.name}
                pinned={pinnedIds.includes(tool.name)}
                onPin={() =>
                  handlePinToggle(tool.name, tool.title || tool.name)
                }
              />
            )}
          />
        ) : (
          <ListView
            data={filteredTools}
            getKey={(tool) => tool.name}
            sx={{mt: 2}}
            render={(tool) => (
              <NorthToolListItem
                id={tool.name}
                title={tool.title || tool.name}
                showDescription
                showShortDescription
                showPin
                pinned={pinnedIds.includes(tool.name)}
                onPin={() =>
                  handlePinToggle(tool.name, tool.title || tool.name)
                }
              />
            )}
          />
        )}
      </PageContent>
    </Page>
  )
}

export default NorthPage
