import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  alpha,
  styled,
} from '@mui/material'
import type {Theme} from '@mui/material'
import {useLayoutEffect, useMemo, useRef, useState} from 'react'

import {useInfo} from '../../hooks/useInfo'
import {InfoModel} from '../../models/infoModels'
import JsonDataViewer, {type JsonObject} from '../fileviewer/JsonDataViewer'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ExpandMoreIcon,
  SearchIcon,
} from '../misc/icons'
import DisplayString from '../values/utils/DisplayString'

type EntryItem = {
  label: string
  subtitle?: string
  data: object
}

type Category = {
  key: string
  title: string
  items: EntryItem[]
}

// Display-name overrides for category keys whose auto-capitalized form does
// not look right (acronyms, etc.).
const CATEGORY_TITLE_OVERRIDES: Record<string, string> = {
  plugin_packages: 'Plugin Packages',
  apis: 'APIs',
}

function getSubtitle(item: Record<string, unknown>): string | undefined {
  const candidates = [
    'plugin_package',
    'python_package',
    'package',
    'package_name',
    'module',
  ]
  for (const key of candidates) {
    const value = item[key]
    if (typeof value === 'string' && value) return value
  }
  return undefined
}

function formatCategoryTitle(key: string) {
  if (CATEGORY_TITLE_OVERRIDES[key]) return CATEGORY_TITLE_OVERRIDES[key]
  return key
    .split('_')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ')
}

function getCategoryKey(entryPoint: Record<string, unknown>): string | null {
  let category: string | undefined
  if ('entry_point_type' in entryPoint) {
    category = entryPoint.entry_point_type as string
  } else if ('plugin_type' in entryPoint) {
    category = entryPoint.plugin_type as string
  }
  if (!category) return null
  // TODO Schema plugins are recategorized as package plugins. This can be
  // removed once all plugins have been migrated and we remove the old plugin
  // models.
  if (category === 'schema') category = 'schema_package'
  return category.endsWith('s') ? category : `${category}s`
}

// eslint-disable-next-line react-refresh/only-export-components
export function buildCategories(info?: InfoModel): Category[] {
  const map: Record<string, EntryItem[]> = {}

  if (info?.plugin_packages?.length) {
    map.plugin_packages = info.plugin_packages.map((pkg, i) => ({
      label: (pkg.name as string) || `Unnamed Plugin Package ${i}`,
      subtitle:
        (pkg.version as string) ||
        (pkg.description as string) ||
        getSubtitle(pkg),
      data: pkg,
    }))
  }

  info?.plugin_entry_points?.forEach((entryPoint) => {
    const key = getCategoryKey(entryPoint)
    if (!key) return
    const item: EntryItem = {
      label:
        (entryPoint.name as string) ||
        (entryPoint.id ? `id:${entryPoint.id}` : 'Unnamed'),
      subtitle: getSubtitle(entryPoint),
      data: entryPoint,
    }
    if (map[key]) map[key].push(item)
    else map[key] = [item]
  })

  const orderedKeys = [
    ...(map.plugin_packages ? ['plugin_packages'] : []),
    ...Object.keys(map)
      .filter((k) => k !== 'plugin_packages')
      .sort(),
  ]

  return orderedKeys.map((key) => ({
    key,
    title: formatCategoryTitle(key),
    items: map[key],
  }))
}

const RoundedAccordion = styled(Accordion)(({theme}) => ({
  borderRadius: Number(theme.shape.borderRadius) * 2,
  '&:before': {
    display: 'none',
  },
  '&:first-of-type, &:last-of-type': {
    borderRadius: Number(theme.shape.borderRadius) * 2,
  },
}))

type DetailsDialogProps = {
  title: string
  data?: object
  onClose: () => void
}

function DetailsDialog({title, data, onClose}: DetailsDialogProps) {
  if (!data) return null
  return (
    <Dialog maxWidth='md' fullWidth open onClose={onClose}>
      <DialogTitle sx={{pr: 6}}>{title}</DialogTitle>
      <IconButton
        aria-label='Close'
        onClick={onClose}
        sx={{position: 'absolute', right: 8, top: 8}}
      >
        <CloseIcon />
      </IconButton>
      <DialogContent>
        <JsonDataViewer data={data as JsonObject} />
      </DialogContent>
    </Dialog>
  )
}

export type DistributionDetailsProps = {
  defaultExpanded?: boolean
}

export default function DistributionDetails({
  defaultExpanded = false,
}: DistributionDetailsProps) {
  const {data: info} = useInfo()
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [tabsExpanded, setTabsExpanded] = useState(false)
  const [selected, setSelected] = useState<EntryItem | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>('')

  const categories = useMemo(() => buildCategories(info), [info])
  const query = search.trim().toLowerCase()

  const matches = (item: EntryItem) =>
    !query ||
    (item.label + ' ' + (item.subtitle ?? '')).toLowerCase().includes(query)

  const visibleCategories = useMemo(
    () =>
      categories
        .map((cat) => ({
          cat,
          count: cat.items.filter(
            (item) =>
              !query ||
              (item.label + ' ' + (item.subtitle ?? ''))
                .toLowerCase()
                .includes(query),
          ).length,
        }))
        .filter(({count}) => count > 0),
    [categories, query],
  )

  const activeIndex = Math.max(
    0,
    visibleCategories.findIndex(({cat}) => cat.key === activeKey),
  )
  const current = visibleCategories[activeIndex]?.cat

  const filteredItems = current ? current.items.filter(matches) : []

  const tabsContainerRef = useRef<HTMLDivElement | null>(null)
  const tabRefs = useRef<(HTMLElement | null)[]>([])
  const [firstOverflowIdx, setFirstOverflowIdx] = useState<number>(
    Number.POSITIVE_INFINITY,
  )

  useLayoutEffect(() => {
    const container = tabsContainerRef.current
    if (!container) return
    const compute = () => {
      const containerWidth = container.clientWidth
      // In jsdom (tests) layout widths are 0 — skip detection entirely so
      // every tab stays visible.
      if (containerWidth === 0) {
        setFirstOverflowIdx(Number.POSITIVE_INFINITY)
        return
      }
      const chevronSpace = 48
      let firstOverflow = visibleCategories.length
      for (let i = 0; i < tabRefs.current.length; i++) {
        const el = tabRefs.current[i]
        if (!el || el.offsetWidth === 0) continue
        if (el.offsetLeft + el.offsetWidth > containerWidth - chevronSpace) {
          firstOverflow = i
          break
        }
      }
      setFirstOverflowIdx(firstOverflow)
    }
    compute()
    const observer = new ResizeObserver(compute)
    observer.observe(container)
    return () => observer.disconnect()
  }, [visibleCategories, tabsExpanded])

  const hasOverflow = firstOverflowIdx < visibleCategories.length

  const versionLabel = info?.version
    ? `version ${info.version}${info.oasis ? '@oasis' : ''}`
    : 'version unknown'

  return (
    <RoundedAccordion disableGutters defaultExpanded={defaultExpanded}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Stack
          direction='row'
          alignItems='center'
          justifyContent='space-between'
          sx={{width: '100%', pr: 1}}
        >
          <Typography variant='h2' color='primary'>
            Distribution Details
          </Typography>
          <Chip
            size='small'
            label={versionLabel}
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          />
        </Stack>
      </AccordionSummary>
      <AccordionDetails>
        {categories.length === 0 ? (
          <Typography variant='body1' color='text.secondary'>
            No distribution information available.
          </Typography>
        ) : (
          <Stack spacing={2}>
            <TextField
              size='small'
              fullWidth
              placeholder='Search plugins, parsers, apps...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position='start'>
                      <SearchIcon fontSize='small' />
                    </InputAdornment>
                  ),
                },
                htmlInput: {'aria-label': 'Search plugins, parsers, apps'},
              }}
            />
            <Stack
              ref={tabsContainerRef}
              direction='row'
              alignItems='flex-start'
            >
              <Tabs
                value={activeIndex}
                onChange={(_: React.SyntheticEvent, v: number) =>
                  setActiveKey(visibleCategories[v]?.cat.key ?? null)
                }
                variant='scrollable'
                scrollButtons={false}
                sx={{
                  flex: 1,
                  minWidth: 0,
                  minHeight: 48,
                  '& .MuiTabs-flexContainer': {
                    flexWrap: tabsExpanded ? 'wrap' : 'nowrap',
                    rowGap: tabsExpanded ? 1 : 0,
                  },
                  '& .MuiTabs-scroller': {
                    overflow: 'hidden !important',
                  },
                  '& .MuiTabs-indicator': {
                    display: tabsExpanded ? 'none' : 'block',
                  },
                }}
              >
                {visibleCategories.map(({cat, count}, idx) => {
                  const isSelected = idx === activeIndex
                  const hidden = !tabsExpanded && idx >= firstOverflowIdx
                  return (
                    <Tab
                      key={cat.key}
                      ref={(el: HTMLElement | null) => {
                        tabRefs.current[idx] = el
                      }}
                      sx={{
                        display: hidden ? 'none' : undefined,
                      }}
                      label={
                        <Stack direction='row' spacing={1} alignItems='center'>
                          <span>{cat.title}</span>
                          <Chip
                            size='small'
                            label={count}
                            sx={(theme: Theme) => ({
                              height: 20,
                              ...(isSelected && {
                                backgroundColor: alpha(
                                  theme.palette.primary.main,
                                  0.12,
                                ),
                                color: theme.palette.primary.main,
                                fontWeight: 600,
                              }),
                            })}
                          />
                        </Stack>
                      }
                    />
                  )
                })}
              </Tabs>
              <Tooltip
                title={
                  !hasOverflow && !tabsExpanded
                    ? ''
                    : tabsExpanded
                      ? 'Show less'
                      : 'Show more'
                }
              >
                <span>
                  <IconButton
                    size='small'
                    onClick={() => setTabsExpanded((v) => !v)}
                    disabled={!hasOverflow && !tabsExpanded}
                    aria-label={
                      tabsExpanded ? 'Show fewer tabs' : 'Show more tabs'
                    }
                    sx={{mt: 0.5}}
                  >
                    {tabsExpanded ? <ChevronLeftIcon /> : <ChevronRightIcon />}
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
            <Box>
              {filteredItems.length === 0 ? (
                <Typography variant='body1' color='text.secondary'>
                  No results found.
                </Typography>
              ) : (
                <Stack
                  direction='row'
                  flexWrap='wrap'
                  sx={{gap: 1}}
                  role='list'
                  aria-label={`${current?.title} items`}
                >
                  {filteredItems.map((item, i) => (
                    <Box
                      key={`${item.label}-${i}`}
                      role='listitem'
                      onClick={() => {
                        setSelected(item)
                        setSelectedCategory(current?.title ?? '')
                      }}
                      sx={(theme: Theme) => ({
                        cursor: 'pointer',
                        border: `1px solid ${
                          query
                            ? theme.palette.primary.main
                            : theme.palette.divider
                        }`,
                        backgroundColor: query
                          ? alpha(theme.palette.primary.main, 0.08)
                          : 'transparent',
                        color: query ? theme.palette.primary.main : 'inherit',
                        borderRadius: 1,
                        px: 1.25,
                        py: 0.5,
                        minWidth: 0,
                        transition: theme.transitions.create([
                          'border-color',
                          'background-color',
                          'color',
                        ]),
                        '&:hover': {
                          borderColor: theme.palette.primary.main,
                          backgroundColor: alpha(
                            theme.palette.primary.main,
                            0.12,
                          ),
                        },
                      })}
                    >
                      <DisplayString variant='body1' sx={{lineHeight: 1.3}}>
                        {item.label}
                      </DisplayString>
                      {item.subtitle && (
                        <DisplayString
                          variant='monospace'
                          color='text.secondary'
                          sx={{lineHeight: 1.2, fontSize: '0.75rem'}}
                        >
                          {item.subtitle}
                        </DisplayString>
                      )}
                    </Box>
                  ))}
                </Stack>
              )}
              {current && (
                <Typography
                  variant='body1'
                  color='text.secondary'
                  sx={{display: 'block', mt: 1.5, fontSize: '0.75rem'}}
                >
                  Showing {filteredItems.length} of {current.items.length}{' '}
                  {current.title.toLowerCase()}
                </Typography>
              )}
            </Box>
          </Stack>
        )}
      </AccordionDetails>
      <DetailsDialog
        title={selectedCategory}
        data={selected?.data}
        onClose={() => setSelected(null)}
      />
    </RoundedAccordion>
  )
}
