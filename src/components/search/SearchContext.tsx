/*
 * Copyright The NOMAD Authors.
 *
 * This file is part of NOMAD. See https://nomad-lab.eu for further info.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {Box, Link} from '@mui/material'
import {makeStyles} from '@mui/styles'
import {useQueryClient} from '@tanstack/react-query'
import type {QueryClient} from '@tanstack/react-query'
import jmespath from 'jmespath'
import {
  cloneDeep,
  debounce,
  flattenDeep,
  isArray,
  isBoolean,
  isEmpty,
  isEqual,
  isFunction,
  isNil,
  isObject,
  isPlainObject,
  isSet,
  size,
} from 'lodash-es'
import qs from 'qs'
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {v4 as uuidv4} from 'uuid'

import {
  getSearchEntriesOptions,
  getSearchQuantityDefinitionOptions,
} from '../../api/queries'
import useApi from '../../api/useApi'
import useAuth from '../../hooks/useAuth'
import {useUserGroups} from '../../hooks/useUserGroups'
import {
  addColumnDefaults,
  combinePagination,
} from '../../legacy/components/datatable/Datatable'
import {Filter} from '../../legacy/components/search/Filter'
import {SearchSuggestion} from '../../legacy/components/search/SearchSuggestion'
import {inputSectionContext} from '../../legacy/components/search/input/InputNestedObject'
import {getWidgetsObject} from '../../legacy/components/search/widgets/Widget'
import {Quantity} from '../../legacy/components/units/Quantity'
import {Unit} from '../../legacy/components/units/Unit'
import {
  DType,
  authorList,
  entryName,
  entryType,
  formatBoolean,
  formatNumber,
  formatTimestamp,
  getSuggestions,
  parseJMESPath,
  parseOperator,
  parseQuantityName,
  rsplit,
} from '../../legacy/utils'
import type {MetadataRequired} from '../../models/graphRequestModels'
import {
  atom,
  atomFamily,
  selector,
  selectorFamily,
  useRecoilCallback,
  useRecoilState,
  useRecoilValue,
  useSetRecoilState,
} from '../../recoilShim'
import {getPermissions} from '../../utils/permissions'
import UploadStatus from '../misc/UploadStatus'
import TableText from '../table/TableText'
import useUnitContext from '../units/useUnitContext'

const useWidthConstrainedStyles = makeStyles(() => ({
  root: {
    maxWidth: '500px',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
  },
}))

function WidthConstrained(props: {children?: React.ReactNode}) {
  const styles = useWidthConstrainedStyles()
  return <Box className={styles.root}>{props.children}</Box>
}

const debounceTime = 450
// Logical operators that may be used as keys in the locked filters.
const logicalOperators = ['and', 'or', 'not']

/**
 * Returns the active free-text values in a GUI query.
 *
 * Free-text filters are stored as Sets in the search context, but URL-loaded
 * and test queries can also provide arrays or a scalar value.
 */
/**
 * Normalizes a successful search response so an empty or incomplete response
 * cannot leave the previous result page visible. The API normally supplies a
 * total, but using the returned row count as a fallback keeps an empty
 * response in the explicit no-results state.
 */
export function normalizeSearchResults(response: any): {
  data: any[]
  pagination: any
} {
  const result = response?.response?.response || {}
  const data = Array.isArray(result.data) ? result.data : []
  const pagination = result.pagination || {}

  return {
    data,
    pagination: {
      ...pagination,
      total:
        typeof pagination.total === 'number' ? pagination.total : data.length,
    },
  }
}

/**
 * Appends a cursor page without showing the same entry more than once. Search
 * responses should have unique entry IDs, but deduplicating here also protects
 * the table when a backend page overlaps the previous page or a response is
 * replayed after a cursor retry.
 */
export function appendUniqueSearchResults(
  existing: any[] = [],
  incoming: any[] = [],
): any[] {
  const result = [...existing]
  const seenEntryIds = new Set(
    existing
      .map((row) => row?.entry_id)
      .filter((entryId) => entryId !== undefined && entryId !== null)
      .map((entryId) => String(entryId)),
  )

  for (const row of incoming) {
    const entryId = row?.entry_id
    if (entryId === undefined || entryId === null) {
      result.push(row)
      continue
    }

    const key = String(entryId)
    if (!seenEntryIds.has(key)) {
      seenEntryIds.add(key)
      result.push(row)
    }
  }

  return result
}

function getSearchErrorMessage(error: unknown): string {
  const errorObject = error as any
  const message =
    (typeof error === 'string' && error) ||
    (error instanceof Error && error.message) ||
    errorObject?.message ||
    errorObject?.response?.data?.message ||
    errorObject?.response?.data?.detail ||
    errorObject?.response?.statusText ||
    errorObject?.statusText

  if (
    typeof message === 'string' &&
    /unsupported|invalid\s+(?:free[- ]?text\s+)?query|query\s+syntax|syntax\s+error/i.test(
      message,
    )
  ) {
    return 'Unsupported query: free-text search is unavailable for this app.'
  }

  return typeof message === 'string' && message.trim()
    ? message
    : 'Search failed. Please try again.'
}

export type SearchCallOptions = {
  /** Skip the app-wide loading indicator, e.g. for background refreshes. */
  noLoading?: boolean
}

type HitsRequest = {
  query: any
  pagination: any
  required: any
}

type HitsRequestBatch<T extends HitsRequest = HitsRequest> = {
  query: any
  pagination: any
  required: any
  requests: T[]
}

/**
 * Groups independent hit requests that can be served by one API response.
 * Include-only projections are merged by taking the union of their fields.
 * Other projection styles are combined only when they are identical.
 */
export function createHitsRequestBatches<T extends HitsRequest>(
  requests: T[],
): HitsRequestBatch<T>[] {
  const batches: HitsRequestBatch<T>[] = []

  for (const request of requests) {
    const include = request.required?.include
    const isIncludeOnly = isArray(include) && !request.required?.exclude
    const batch = batches.find((candidate) => {
      if (
        !isEqual(candidate.query, request.query) ||
        !isEqual(candidate.pagination, request.pagination)
      ) {
        return false
      }

      const candidateInclude = candidate.required?.include
      const candidateIsIncludeOnly =
        isArray(candidateInclude) && !candidate.required?.exclude
      return (
        (isIncludeOnly && candidateIsIncludeOnly) ||
        isEqual(candidate.required, request.required)
      )
    })

    if (!batch) {
      batches.push({
        query: request.query,
        pagination: request.pagination,
        required: request.required,
        requests: [request],
      })
      continue
    }

    batch.requests.push(request)
    if (isIncludeOnly) {
      batch.required = {
        ...batch.required,
        include: [...new Set([...batch.required.include, ...include])],
      }
    }
  }

  return batches
}

export interface SearchContextProps {
  initialFiltersLocked?: any
  initialColumns?: any[]
  initialRows?: any
  initialMenu?: any
  initialPagination?: any
  initialDashboard?: any
  initialSearchQuantities?: any
  initialFilterValues?: any
  initialSearchSyntaxes?: any
  initialQuery?: any
  initialFilterAbbreviations?: any
  initialRequired?: MetadataRequired
  children?: React.ReactNode
  id?: string
  suggestionHistorySize?: number
}

/**
 * Ensures include projections contain every table column's source quantity
 * and, for object columns, its descendants. When columns exist without an
 * explicit projection, a minimal include projection is created. Exclude-only
 * projections are left unchanged.
 */
export function mergeRequiredWithColumns(
  required: MetadataRequired | undefined,
  columns: Array<{search_quantity?: unknown; selected?: unknown}> | undefined,
  searchQuantities?: Record<string, {dtype?: string}>,
): MetadataRequired | undefined {
  if ((!required?.include && required?.exclude) || !columns?.length) {
    return required
  }

  const columnQuantities = columns
    .flatMap((column) => {
      if (typeof column.search_quantity !== 'string') return []
      const quantity = parseJMESPath(column.search_quantity).quantity
      if (!quantity) return []
      return searchQuantities?.[quantity]?.dtype === DType.Unknown
        ? [quantity, `${quantity}.*`]
        : [quantity]
    })
    .filter((quantity): quantity is string => !!quantity)

  // Include nested NMR site records when the app exposes NMR site search so the
  // Entries / Matched Sites view toggle can display matching sites without extra requests.
  const extraQuantities = searchQuantities?.[
    'results.properties.spectroscopic.nmr_sites'
  ]
    ? ['results.properties.spectroscopic.nmr_sites.*']
    : []

  return {
    ...required,
    include: [
      ...new Set([
        ...(required?.include || ['entry_id']),
        ...columnQuantities,
        ...extraQuantities,
      ]),
    ],
  }
}

type RowActionConfig = {type?: string; filepath?: string; path?: string}

/**
 * Ensures include projections contain the quantities read by row actions: the
 * file path of NORTH actions (plus the upload id they launch the tool for) and
 * the link of URL actions. Dynamic `data.*` quantities without a schema suffix
 * fail the API validation, so they are added as wildcard patterns instead.
 */
export function mergeRequiredWithRowActions(
  required: MetadataRequired | undefined,
  rows:
    | {
        actions?: {
          enabled?: boolean
          items?: RowActionConfig[]
          options?: Record<string, RowActionConfig>
        }
      }
    | undefined,
): MetadataRequired | undefined {
  const actions = rows?.actions
  if (!required?.include || !actions?.enabled) {
    return required
  }

  const actionQuantities = (
    actions.items ?? Object.values(actions.options ?? {})
  ).flatMap((action) => {
    const path = action.type === 'north' ? action.filepath : action.path
    if (typeof path !== 'string') return []
    const {quantity, error} = parseJMESPath(path)
    if (error || !quantity) return []
    const dynamic = quantity.startsWith('data.') && !quantity.includes('#')
    return [
      dynamic ? `${quantity}*` : quantity,
      ...(action.type === 'north' ? ['upload_id'] : []),
    ]
  })

  return {
    ...required,
    include: [...new Set([...required.include, ...actionQuantities])],
  }
}

/**
 * React context that provides access to the search state implemented with
 * Recoil.js. The purpose of this context is to hide the Recoil.js
 * implementation details and provide a clean access to individual states.
 *
 * Each search filter, aggregation query and aggregation result is mapped into a
 * separate Recoil.js Atom. This allows components to hook into individual
 * search parameters (both for setting and reading their value). This performs
 * much better than having larger Atoms, as this would cause several components
 * to render even if they are not affected by some other search filter or
 * result.
 *
 * Access to the search state is typically made through functions that can be
 * accessed from the context. This way components can hook into individual
 * values of information and do not have to re-render. If we were to provide
 * e.g. the filter values directly within the search context, each component
 * depending on the context would re-render for each filter change regardless if
 * it actually changes the state of that component or not.
 */
export const searchContext = React.createContext<any>(undefined)

export const SearchContext = React.memo(
  ({children, ...props}: SearchContextProps) => {
    // The props only seed the initial search state: they are read once into
    // the per-mount atoms. Capture their first-mount identities so that later
    // prop churn from the parent - e.g. a background refetch recreating the
    // app config objects while a kept-alive page is hidden (see
    // KeepAliveOutlet) - cannot re-create the atoms and silently wipe the
    // live search state.
    const [initialProps] = useState(() => props)
    return <SearchContextInner {...initialProps}>{children}</SearchContextInner>
  },
)
SearchContext.displayName = 'SearchContext'

const SearchContextInner = React.memo(
  ({
    initialFiltersLocked,
    initialColumns,
    initialRows,
    initialMenu,
    initialPagination,
    initialDashboard,
    initialSearchQuantities,
    initialFilterValues,
    initialSearchSyntaxes,
    initialRequired,
    id,
    suggestionHistorySize = 20,
    children,
  }: SearchContextProps) => {
    'use no memo'

    const api = useApi()
    const queryClient = useQueryClient()
    const {units} = useUnitContext()
    const {user} = useAuth()
    const {userGroups} = useUserGroups()
    const oldQuery = useRef<any>(undefined)
    const oldPagination = useRef<any>(undefined)
    const paginationResponse = useRef<any>(undefined)
    const updatedAggsMap = useRef<any>({})
    const apiQueue = useRef<any[]>([])
    const apiMap = useRef<any>({})
    // Tracks the latest request that can update search results. Aggregation-only
    // requests must not invalidate an in-flight hits response for the same
    // query and pagination.
    const latestResultsRequest = useRef(0)
    const hitsRequests = useRef(
      new Map<
        symbol,
        HitsRequest & {
          active: boolean
          receive: (results: any, error: any, update: any) => void
        }
      >(),
    )
    const hitsBatchTimer = useRef<ReturnType<typeof setTimeout>>()
    const updatedFilters = useRef<Set<any>>(new Set())
    const firstLoad = useRef(true)
    const disableUpdate = useRef(false)
    const indexFilters = useRef(0)
    const indexLocked = useRef(0)
    const contextID = useMemo(() => uuidv4(), [])

    // Clean up batch timers and invalidate active requests when the search
    // context unmounts to prevent async callbacks from firing on dead components.
    useEffect(
      () => () => {
        if (hitsBatchTimer.current) {
          clearTimeout(hitsBatchTimer.current)
        }
        for (const request of hitsRequests.current.values()) {
          request.active = false
        }
        hitsRequests.current.clear()
      },
      [],
    )

    const requiredWithColumns = useMemo(
      () =>
        mergeRequiredWithRowActions(
          mergeRequiredWithColumns(
            initialRequired,
            initialColumns,
            initialSearchQuantities,
          ),
          initialRows,
        ),
      [initialRequired, initialColumns, initialSearchQuantities, initialRows],
    )

    // Initialize the set of filters that are available in this context
    const {initialFilterPaths, initialFilterAbbreviations} = useMemo(() => {
      return {
        initialFilterPaths: new Set(Object.keys(initialSearchQuantities)),
        initialFilterAbbreviations: getAbbreviations(initialSearchQuantities),
      }
    }, [initialSearchQuantities])

    // The final set of columns
    const columns = useMemo(() => {
      if (!initialColumns) return undefined

      let options: any[] = cloneDeep(initialColumns)
      options.forEach((option: any) => {
        const parseResults = parseJMESPath(option.search_quantity)
        if (parseResults.error) {
          throw Error(
            `Invalid JMESPath query in the app columns: ${option.search_quantity}`,
          )
        }
        option.sortable = parseResults.quantity === option.search_quantity
        const filter = initialSearchQuantities[parseResults.quantity as string]
        const storageUnit = filter?.unit
        const displayUnit = option.unit
        const finalUnit =
          storageUnit || displayUnit
            ? displayUnit
              ? new Unit(displayUnit)
              : new Unit(storageUnit).toSystem(units)
            : undefined
        option.label = option.title || filter?.label
        if (finalUnit) {
          option.label = `${option.label} (${finalUnit.label()})`
        }

        // Automatically determine the render function based on metainfo.
        option.render = (data: any) => {
          // Get value using JMESPath
          let value = jmespath.search(data, parseResults.path)
          if (isNil(value)) return value

          // Flatten arrays to a single list
          const isList = isArray(value)
          value = isList ? flattenDeep(value) : value

          // Function for rendering individual values
          const renderValue = (value: any, option: any) => {
            const format = option.format
            const dtype = filter?.dtype

            if (dtype === DType.Timestamp) {
              return formatTimestamp(value, format?.mode)
            } else if (dtype === DType.Boolean) {
              return formatBoolean(value)
            }

            if (finalUnit) {
              value = new Quantity(value, storageUnit).to(finalUnit).value()
            }
            if (dtype === DType.Int || dtype === DType.Float) {
              return formatNumber(value, dtype, format?.mode, format?.decimals)
            }

            return value
          }

          return (
            <TableText
              value={
                isList
                  ? value
                      .map((v: any) => renderValue(v, option))
                      .join(option?.format?.separator || ', ')
                  : renderValue(value, option)
              }
            />
          )
        }
      })

      // Custom render and other setting overrides are used for a subset of
      // columns.
      const overrides: any = {
        entry_name: {
          render: (entry: any) => <TableText value={entryName(entry)} />,
        },
        entry_type: {
          render: (entry: any) => <TableText value={entryType(entry)} />,
        },
        upload_create_time: {
          render: (row: any) =>
            row?.upload_create_time ? (
              <TableText value={formatTimestamp(row.upload_create_time)} />
            ) : (
              <TableText value='no upload time' />
            ),
        },
        entry_create_time: {
          render: (row: any) =>
            row?.entry_create_time ? (
              <TableText value={formatTimestamp(row.entry_create_time)} />
            ) : (
              <TableText value='no entry time' />
            ),
        },
        authors: {
          sortable: false,
          render: (row: any) => <TableText value={authorList(row)} />,
          align: 'left',
        },
        references: {
          sortable: false,
          render: (row: any) => {
            const refs = row.references || []
            if (refs.length > 0) {
              return (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%',
                    gap: 0,
                  }}
                >
                  {refs.map((ref: any) => (
                    <Link
                      key={ref}
                      href={ref}
                      target='_blank'
                      rel='noopener'
                      onClick={(e: any) => e.stopPropagation()}
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        display: 'inline-block',
                        maxWidth: '100%',
                      }}
                    >
                      {ref}
                    </Link>
                  ))}
                </Box>
              )
            } else {
              return <i>no references</i>
            }
          },
        },
        datasets: {
          sortable: false,
          render: (entry: any) => {
            const datasets = entry.datasets || []
            if (datasets.length > 0) {
              return (
                <TableText
                  value={datasets
                    .map((dataset: any) => dataset.dataset_name)
                    .join(', ')}
                />
              )
            } else {
              return <i>no datasets</i>
            }
          },
        },
        published: {
          render: (entry: any) => {
            const permissions = getPermissions(user, userGroups, entry)
            return (
              <UploadStatus
                published={entry?.published}
                with_embargo={entry?.with_embargo}
                {...permissions}
              />
            )
          },
        },
      }

      // Add key, defaults, and custom overrides
      options = options.map((column: any) => ({
        ...column,
        key: column.search_quantity,
      }))
      addColumnDefaults(options, undefined as any, initialSearchQuantities)
      options = options.map((column: any) => ({
        ...column,
        ...(overrides[column.search_quantity] || {}),
      }))

      return options
    }, [initialSearchQuantities, initialColumns, units, user, userGroups])

    // The final row configuration
    const rows = useMemo(() => {
      return initialRows || undefined
    }, [initialRows])

    // The final menu configuration
    const menu = useMemo(() => {
      return initialMenu
    }, [initialMenu])

    // The final dashboard configuration
    const dashboard = useMemo(() => {
      return initialDashboard
        ? {
            ...initialDashboard,
            widgets: getWidgetsObject(initialDashboard?.widgets || []),
          }
        : undefined
    }, [initialDashboard])

    // Initialize the search context state: any parameters in the URL are read and
    // default values as specified in filter registry are loaded
    const [initialQuery, initialAggs, filterDefaults] = useMemo(() => {
      const filterDefaults: any = {}
      for (const [key, value] of Object.entries(
        initialSearchQuantities,
      ) as Array<[string, any]>) {
        if (!isNil(value.default)) {
          filterDefaults[key] = value.default
        }
      }
      const initialAggs: any = {}
      for (const key of initialFilterPaths as Set<string>) {
        initialAggs[key] = {
          default: {update: false},
        }
      }
      return [
        parseQueries(
          initialFilterValues,
          initialSearchQuantities,
          initialFilterAbbreviations.filterFullnames,
        ),
        initialAggs,
        filterDefaults,
      ]
    }, [
      initialSearchQuantities,
      initialFilterAbbreviations,
      initialFilterValues,
      initialFilterPaths,
    ])

    // Atoms + setters and getters are used instead of regular React states to
    // avoid re-rendering components that are not depending on these values. The
    // Recoil mechanisms are abstracted under hooks in order to make it easier to
    // replace Recoil with some other state management library in the future.
    const {
      useFilterLocked,
      useFiltersLocked,
      useFiltersLockedState,
      useFilterValue,
      useSetFilter,
      useFilterState,
      useFilters,
      useFilterNames,
      useFiltersData,
      useFilterMaps,
      useResetFilters,
      useQueryString,
      useQueryModes,
      aggsFamily,
      useWidgetValue,
      useSetWidget,
      useWidgetState,
      useWidgetsValue,
      useWidgetsState,
      useAddWidget,
      useRemoveWidget,
      useResetWidgets,
      useQuery,
      useSearchSuggestionsValue,
      useSetSearchSuggestions,
      usePagination,
      useSetPagination,
      usePaginationState,
      useAgg,
      useSearchQuantityDefinition,
      useParseQuery,
      useAggs,
      useSetAggsResponse,
      useSetFilters,
      useUpdateFilter,
      useSetFiltersData,
      useIsMenuOpen,
      useSetIsMenuOpen,
      useEditQuery,
      useSetEditQuery,
      useIsCollapsed,
      useSetIsCollapsed,
      useIsStatisticsEnabled,
      useSetIsStatisticsEnabled,
      useApiQuery,
      useSetApiQuery,
      useApiData,
      useSetApiData,
      useSearchError,
      useSetSearchError,
      useResults,
      useClearResults,
      useSetResults,
      useResultsUsed,
      useRequired,
    } = useMemo<any>(() => {
      const isMenuOpenState = atom({
        key: `isMenuOpen_${contextID}`,
        default: false,
      })

      // Used to send a query string from one component (e.g. an active
      // filter chip) to the search bar so it can be loaded into the input
      // for editing. Not persisted: it is consumed and cleared immediately
      // by whoever reads it.
      const editQueryState = atom<string | undefined>({
        key: `editQuery_${contextID}`,
        default: undefined,
      })

      const isCollapsedState = atom({
        key: `isCollapsed_${contextID}`,
        default: false,
      })

      const isStatisticsEnabledState = atom({
        key: `statisticsEnabled_${contextID}`,
        default: true,
      })

      const apiDataState = atom({
        key: `apiData_${contextID}`,
        default: null,
      })

      const apiQueryState = atom({
        key: `apiQuery_${contextID}`,
        default: null,
      })

      const searchErrorState = atom<string | undefined>({
        key: `searchError_${contextID}`,
        default: undefined,
      })

      const resultsState = atom<any>({
        key: `results_${contextID}`,
        default: {
          pagination: {},
          loading: false,
        },
      })

      const resultsUsedState = atom({
        key: `resultsUsed_${contextID}`,
        default: false,
      })

      let suggestions: any[] = []
      const suggestionID = id && `nomad-searchcontext-${id}`
      if (suggestionID) {
        try {
          suggestions = JSON.parse(
            window.localStorage.getItem(suggestionID) as string,
          )
            .map((item: any) => new SearchSuggestion(item))
            .slice(0, suggestionHistorySize)
        } catch (e) {}
      }
      const searchSuggestionsState = atom<any>({
        key: `searchSuggestions_${contextID}`,
        default: suggestions,
        effects: [
          ({onSet}: any) => {
            if (suggestionID) {
              onSet((newValue: any, _: any, isReset: any) => {
                if (isReset) {
                  window.localStorage.removeItem(suggestionID)
                } else {
                  window.localStorage.setItem(
                    suggestionID,
                    JSON.stringify(newValue),
                  )
                }
              })
            }
          },
        ],
      })

      const requiredState = atom<MetadataRequired>({
        key: `required_${contextID}`,
        default: requiredWithColumns || {
          exclude: ['quantities', 'sections', 'files'],
        },
      })

      // Stores the available filters. Initialized with static filters, can be
      // modified later.
      const filtersDataState = atom<any>({
        key: `filtersData_${contextID}`,
        default: initialSearchQuantities,
      })

      const filterNamesState = selector({
        key: `filters${contextID}`,
        get: ({get}: any) => new Set(Object.keys(get(filtersDataState))),
      })

      const queryFamily = atomFamily({
        key: `queryFamily_${contextID}`,
        default: (name: any) => initialQuery[name],
      })

      const queryModesFamily = atomFamily({
        key: `queryModesFamily_${contextID}`,
        default: (_name: any) => undefined,
      })

      // Used to get/set the state of all filters at once
      const filtersState = selector({
        key: `filtersState_${contextID}`,
        get: ({get}: any) => {
          const query: any = {}
          for (const key of get(filterNamesState) as Set<string>) {
            const filter = get(queryFamily(key))
            query[key] = filter
          }
          return query
        },
        set: ({get, set}: any, values: any) => {
          for (const key of get(filterNamesState) as Set<string>) {
            set(queryFamily(key), values?.[key])
          }
        },
      })

      // Stores a mapping between filter abbreviations and their full names.
      const filterMapsState = selector({
        key: `filterAbbreviations_${contextID}`,
        get: ({get}: any) => {
          const filterData = get(filtersDataState)
          return getAbbreviations(filterData)
        },
      })

      const paginationState = atom<any>({
        key: `pagination_${contextID}`,
        default: initialPagination,
      })

      const guiLocked = parseQueries(
        initialFiltersLocked,
        initialSearchQuantities,
        initialFilterAbbreviations.filterFullnames,
      )
      const lockedFamily = atomFamily({
        key: `lockedFamily_${contextID}`,
        default: (name: any) => guiLocked?.[name],
      })

      // Used to set the locked state of several filters at once. Logical
      // operators are included so that the locked filters can also contain
      // and/or/not queries, which are passed to the API as they are.
      const lockedState = selector({
        key: `lockedState_${contextID}`,
        get: ({get}: any) => {
          const locks: any = {}
          const keys = [
            ...(get(filterNamesState) as Set<string>),
            ...logicalOperators,
          ]
          for (const key of keys) {
            const filter = get(lockedFamily(key))
            if (!isNil(filter)) locks[key] = filter
          }
          return locks
        },
      })

      /**
       * A Recoil.js selector that aggregates all the currently set filters into a
       * single query object used by the API.
       */
      const queryState = selector({
        key: `query_${contextID}`,
        get: ({get}: any) => {
          const query: any = {}
          for (const key of get(filterNamesState) as Set<string>) {
            const filter = get(queryFamily(key))
            if (!isNil(filter) && (!isObject(filter) || !isEmpty(filter))) {
              query[key] = filter
            }
          }
          return query
        },
        set: ({set, get}: any, data: any) => {
          for (const filter of get(filterNamesState) as Set<string>) {
            set(queryFamily(filter), undefined)
          }
          if (data) {
            for (const [key, value] of Object.entries(data)) {
              set(queryFamily(key), value)
            }
          }
        },
      })

      /**
       * A Recoil.js selector that return the dynamic query modes state
       */
      const queryModesState = selector({
        key: `queryModes_${contextID}`,
        get: ({get}: any) => {
          const queryModes: any = {}
          for (const key of get(filterNamesState) as Set<string>) {
            const queryMode = get(queryModesFamily(key))
            if (queryMode !== undefined) {
              queryModes[key] = queryMode
            }
          }
          return queryModes
        },
      })

      function useQueryModes() {
        return useRecoilValue(queryModesState)
      }

      const widgetFamily = atomFamily({
        key: `widgetFamily_${contextID}`,
        default: (name: any) => dashboard?.widgets?.[name],
      })

      const widgetIds = atom<any[]>({
        key: `widgetIds_${contextID}`,
        default: [...Object.keys(dashboard?.widgets || {})],
      })

      // Used to get/set the widgets configuration
      const widgetsState = selector({
        key: `widgetsState_${contextID}`,
        set: ({set, reset}: any, value: any) => {
          if (value) {
            const ids = Object.keys(value)
            Object.entries(value).forEach(([key, val]: any) =>
              set(widgetFamily(key), val),
            )
            set(widgetIds, ids)
          } else {
            reset(widgetIds)
            reset(widgetFamily)
          }
        },
        get: ({get}: any) => {
          const stats: any = {}
          const ids = get(widgetIds)
          for (const id of ids as any[]) {
            const stat = get(widgetFamily(id))
            if (stat) stats[id] = stat
          }
          return stats
        },
      })

      function useQuery(_name?: any) {
        return useRecoilValue(queryState)
      }

      /**
       * This hook will expose a function for reading if widgets are shown
       * on the search page. Use this hook if you intend to only view the value and
       * are not interested in setting the value.
       *
       * @param {string} name Name of the filter.
       * @returns Whether the widgets are shown.
       */
      function useWidgetValue(name: any) {
        return useRecoilValue(widgetFamily(name))
      }

      /**
       * This hook will expose a function for setting if widget are shown
       * on the search page. Use this hook if you intend to only set the value and are
       * not interested in reading it.
       *
       * @param {string} name Name of the quantity to set.
       * @returns Function for setting the value
       */
      function useSetWidget(name: any) {
        return useSetRecoilState(widgetFamily(name))
      }

      /**
       * This hook will expose a function for getting and setting whether the
       * widgets are shown. Use this hook if you intend to both read and write the
       * filter value.
       *
       * @param {string} name Name of the filter.
       * @returns Array containing the value and a function for setting it.
       */
      function useWidgetState(name: any) {
        return useRecoilState(widgetFamily(name))
      }

      /**
       * This hook will expose a function for reading a list of anchored quantities.
       *
       * @returns A list containing the anchored quantity names.
       */
      function useWidgetsValue() {
        return useRecoilValue(widgetsState)
      }

      /**
       * This hook will expose a function for reading and writing the object
       * containing all the current widgets.
       *
       * @returns Array containing the value and a function for setting it.
       */
      function useWidgetsState() {
        return useRecoilState(widgetsState)
      }

      /**
       * Returns a function that can be used to add a new widget.
       *
       * @returns Function for setting a new widget value.
       */
      const useAddWidget = () => {
        const add = useRecoilCallback(
          ({set}: any) =>
            (id: any, value: any) => {
              set(widgetFamily(id), value)
              set(widgetIds, (old: any[]) => [...old, id])
            },
          [],
        )
        return add
      }

      /**
       * Returns a function that can be used to remove a widget.
       *
       * @returns Function for removing a widget by id.
       */
      const useRemoveWidget = () => {
        const remove = useRecoilCallback(
          ({set}: any) =>
            (id: any) => {
              set(widgetFamily(id), undefined)
              set(widgetIds, (old: any[]) =>
                [...old].filter((item) => item !== id),
              )
            },
          [],
        )
        return remove
      }

      /**
       * This hook will expose a function for resetting widgets to the initial
       * configuration.
       *
       * @param {string} name Name of the quantity to set.
       * @returns Function for setting the value
       */
      const useResetWidgets = () => {
        const reset = useRecoilCallback(
          ({get, reset}: any) =>
            () => {
              const ids = get(widgetIds) as any[]
              for (const id of ids) {
                reset(widgetFamily(id))
              }
              reset(widgetIds)
            },
          [],
        )
        return reset
      }

      const aggsFamilyRaw = atomFamily({
        key: `aggsFamilyRaw_${contextID}`,
        default: (name: any) => initialAggs[name],
      })

      const aggKeys = atom<any[]>({
        key: `aggKeys_${contextID}`,
        default: [],
      })

      const aggsFamily = selectorFamily({
        key: `aggsFamily_${contextID}`,
        get:
          (id: any) =>
          ({get}: any) => {
            return get(aggsFamilyRaw(id))
          },
        set:
          (id: any) =>
          ({set}: any, value: any) => {
            set(aggsFamilyRaw(id), value)
            set(aggKeys, (prev: any[]) => [...prev, id])
          },
      })

      /**
       * A Recoil.js selector that aggregates all the currently set aggregation
       * requests into a single query object used by the API.
       */
      const aggsState = selector({
        key: `aggs_${contextID}`,
        get: ({get}: any) => {
          const aggs: any = {}
          for (const key of get(aggKeys) as any[]) {
            const agg = get(aggsFamily(key))
            if (agg !== undefined) {
              aggs[key] = agg
            }
          }
          return aggs
        },
      })

      // Atom for each aggregation response.
      const aggsResponseFamily = atomFamily({
        key: `aggsResponseFamily_${contextID}`,
        default: undefined,
      })

      // Recoil.js selector for updating the aggs response in one go.
      const aggsResponseState = selector({
        key: `aggsResponse_${contextID}`,
        get: () => {
          return undefined
        },
        set: ({set}: any, data: any) => {
          if (data) {
            for (const [key, value] of Object.entries(data)) {
              set(aggsResponseFamily(key), value)
            }
          }
        },
      })

      /**
       * This hook will expose a function for reading filter values. Use this hook if
       * you intend to only view the filter values and are not interested in setting
       * the filter.
       *
       * @param {string} name Name of the filter.
       * @returns currently set filter value.
       */
      const useFilterValue = (name: any) => {
        // See in which context this filter is being called. If defined within an
        // inputSectionContext, we set the filter inside nested query.
        const sectionContext = useContext(inputSectionContext) as any
        const section = sectionContext?.section
        const groupIndex: number = sectionContext?.groupIndex ?? 0
        const subname = useMemo(
          () => (section ? name.slice(section.length + 1) : undefined),
          [name, section],
        )

        const value = useRecoilValue(queryFamily(section || name)) as any

        if (!section) return value
        if (isArray(value)) {
          return value[groupIndex]?.[subname]
        }
        return groupIndex === 0 ? value?.[subname] : undefined
      }
      /**
       * This hook will expose a function for setting a filter value. Use this hook if
       * you intend to only set the filter value and are not interested in the query
       * results.
       *
       * @param {string} name Name of the quantity to set.
       * @returns function for setting the value for the given quantity
       */
      const useSetFilter = (name: any) => {
        // See in which context this filter is being called. If defined within an
        // inputSectionContext, we set the filter inside nested query.
        const sectionContext = useContext(inputSectionContext) as any
        const section = sectionContext?.section
        const groupIndex: number = sectionContext?.groupIndex ?? 0
        const subname = useMemo(
          () => (section ? name.slice(section.length + 1) : undefined),
          [name, section],
        )
        const setter = useSetRecoilState(queryFamily(section || name))
        const queryModeSetter = useSetRecoilState(
          queryModesFamily(section || name),
        )

        return useCallback(
          (value: any, config: any = undefined) => {
            updatedFilters.current.add(name)
            queryModeSetter(config?.queryMode)
            if (section) {
              setter((old: any) => {
                // Multi-group nested section: store as array when >1 group is used
                if (groupIndex > 0 || isArray(old)) {
                  const arr: any[] = isArray(old)
                    ? old.map((item: any) => (isNil(item) ? {} : {...item}))
                    : isNil(old)
                      ? [{}]
                      : [{...old}]
                  while (arr.length <= groupIndex) {
                    arr.push({})
                  }
                  const groupObj = {...arr[groupIndex]}
                  const nextVal = isFunction(value)
                    ? value(groupObj[subname])
                    : value
                  if (isNil(clearEmpty(nextVal))) {
                    delete groupObj[subname]
                  } else {
                    groupObj[subname] = nextVal
                  }
                  arr[groupIndex] = groupObj
                  // Trim trailing empty groups
                  while (arr.length > 0 && isNil(clearEmpty(arr[arr.length - 1]))) {
                    arr.pop()
                  }
                  if (arr.length === 0) return undefined
                  if (arr.length === 1) return clearEmpty(arr[0])
                  return arr
                }
                const newValue = isNil(old) ? {} : {...old}
                if (isFunction(value)) {
                  value = value(newValue[subname])
                }
                newValue[subname] = value
                return clearEmpty(newValue)
              })
            } else {
              setter(
                isFunction(value)
                  ? (old: any) => clearEmpty(value(old))
                  : clearEmpty(value),
              )
            }
          },
          [groupIndex, name, queryModeSetter, section, setter, subname],
        )
      }

      /**
       * This hook will expose a function for getting and setting filter values. Use
       * this hook if you intend to both read and write the filter value.
       *
       * @param {string} name Name of the filter.
       * @returns Array containing the filter value and setter function for it.
       */
      const useFilterState = (name: any) => {
        const value = useFilterValue(name)
        const setter = useSetFilter(name)
        return useMemo(() => [value, setter], [value, setter])
      }

      /**
       * Hook that returns a function that returns the current query as a query string
       *
       * @returns {function} A function that updates the query string to reflect the
       * current search page state.
       */
      const useQueryString = () => {
        const query = useRecoilValue(queryState)
        const filtersData = useRecoilValue(filtersDataState)
        const {filterAbbreviations} = useRecoilValue(filterMapsState) as any

        return useCallback(() => {
          return convertQueryGUIToQS(query, filtersData, filterAbbreviations)
        }, [query, filtersData, filterAbbreviations])
      }

      /**
       * Returns a function that can be called to reset all current filters.
       *
       * @returns Function for resetting all filters.
       */
      const useResetFilters = () => {
        const reset = useRecoilCallback(
          ({get, set}: any) =>
            () => {
              const filterNames = get(filterNamesState) as Set<string>
              for (const filter of filterNames) {
                set(queryFamily(filter), undefined)
                set(queryModesFamily(filter), undefined)
              }
            },
          [],
        )
        return reset
      }

      /**
       * This hook will expose a function for reading if the given filter is locked.
       *
       * @param {string} name Name of the filter.
       * @returns Whether the filter is locked or not.
       */
      const useFilterLocked = (name: any) => {
        return useRecoilValue(lockedFamily(name))
      }

      /**
       * This hook will expose a function for reading the locked status of all
       * filters.
       *
       * @returns An object containing a mapping from filter name to a boolean
       * indicating whether it is locked or not.
       */
      const useFiltersLocked = () => {
        return useRecoilValue(lockedState)
      }

      /**
       * This hook will expose a function for reading if the given set of filters are
       * locked.
       *
       * @param {string} names Names of the filters.
       * @returns Array containing the filter values in a map and a setter function.
       */
      const useFiltersLockedState = (names: any) => {
        // We dynamically create a Recoil.js selector that is subscribed to the
        // filters specified in the input. This way only the specified filters will
        // cause a render. Recoil.js requires that each selector/atom has an unique
        // id. Because this hook can be called dynamically, we simply generate the ID
        // sequentially.
        const filterState = useMemo(() => {
          const id = `locked_selector_${contextID}_${indexLocked.current}`
          indexLocked.current += 1
          return selector({
            key: id,
            get: ({get}: any) => {
              const query: any = {}
              for (const key of names) {
                const filter = get(lockedFamily(key))
                query[key] = filter
              }
              return query
            },
          })
          // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [])

        return useRecoilValue(filterState)
      }

      /**
       * This hook will expose a function for getting and setting filter values for
       * the specified list of filters. Use this hook if you intend to both read and
       * write the filter values.
       *
       * @param {string} names Names of the filters.
       * @returns Array containing the filter values in a map and a setter function.
       */
      const useFilters = (names: any) => {
        // We dynamically create a Recoil.js selector that is subscribed to the
        // filters specified in the input. This way only the specified filters will
        // cause a render. Recoil.js requires that each selector/atom has an unique
        // id. Because this hook can be called dynamically, we simply generate the ID
        // sequentially.
        const filterState = useMemo(() => {
          const id = `dynamic_selector_${contextID}_${indexFilters.current}`
          indexFilters.current += 1
          return selector({
            key: id,
            get: ({get}: any) => {
              const query: any = {}
              for (const key of names) {
                const filter = get(queryFamily(key))
                query[key] = filter
              }
              return query
            },
          })
          // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [])

        return useRecoilValue(filterState)
      }

      /**
       * Hook for returning an object containing the currently fetched results,
       * pagination and a function for changing the pagination.
       *
       * @returns {object} {data, pagination, setPagination}
       */
      const useResults = () => {
        const setResultsUsed = useSetRecoilState(resultsUsedState)

        // When loading results for the first time, inform the context that
        // results need to be fetched.
        useEffect(() => {
          setResultsUsed(true)
        }, [setResultsUsed])

        return useRecoilValue(resultsState)
      }

      const useClearResults = () => {
        const setResults = useSetRecoilState(resultsState)
        return useCallback(() => setResults({pagination: {}}), [setResults])
      }

      const useSearchError = () => useRecoilValue(searchErrorState)
      const useSetSearchError = () => useSetRecoilState(searchErrorState)

      /**
       * Hook for modifying an aggregation request and fetching the latest values for
       * this aggregation.
       *
       * @param {string} name The filter name
       * @param {bool} update Whether the hook needs to react to changes in the
       * current query context. E.g. if the component showing the data is not visible,
       * this can be set to false.
       * @param {string} id The aggregation identifier
       * @param {object} config The aggregation configuration. Remember that the
       * value should be a constant or be memoized to avoid a new object being
       * created for each call.
       *
       * @returns {object} An object containing the aggregation results: the layout is
       * specific for each aggregation type.
       */
      const useAgg = (
        name: any,
        update: any,
        id: any = 'default',
        config: any = undefined,
        active: any = true,
      ) => {
        const sectionContext = useContext(inputSectionContext) as any
        const groupSuffix =
          sectionContext?.section &&
          typeof name === 'string' &&
          name.startsWith(`${sectionContext.section}.`) &&
          sectionContext?.groupIndex !== undefined
            ? `__group_${sectionContext.groupIndex}`
            : ''
        const key = useMemo(
          () => `${name}:${id}${groupSuffix}`,
          [name, id, groupSuffix],
        )
        const setAgg = useSetRecoilState(aggsFamily(key))
        const aggResponse = useRecoilValue(aggsResponseFamily(key))
        const filtersData = useRecoilValue(filtersDataState) as any

        // Whenever the aggregation requirements change, create the final
        // aggregation config and set it in the search context: this will then
        // trigger any required API calls that also return the aggregation
        // response that is returned by this hook.
        useEffect(() => {
          if (!active) return
          const defaults = filtersData[name]?.aggs?.[config?.type]
          const finalConfig = {
            update: update,
            ...(defaults || {}),
            ...config,
          }
          setAgg(finalConfig)
        }, [name, update, setAgg, config, filtersData, active])

        return aggResponse
      }

      /**
       * Hook for getting a search quantity definition. If the quantity
       * definition does not exist in the current context, it will be fetched
       * using the API.
       */
      const useSearchQuantityDefinition = (name: any) => {
        const [filtersData, setFiltersData] = useRecoilState(
          filtersDataState,
        ) as any
        const [error, setError] = useState<any>()
        const [searchQuantityDefinition, setSearchQuantityDefinition] =
          useState<any>(filtersData[name])

        // If name is valid and the definition is found in the registry, set it.
        useEffect(() => {
          if (name && filtersData[name]) {
            setSearchQuantityDefinition(filtersData[name])
          }
        }, [name, filtersData])

        // If the search quantity definition does not yet exist, fetch it from the API, or
        // create a dummy definition.
        useEffect(() => {
          if (name) {
            if (!searchQuantityDefinition) {
              let {dtype} = parseQuantityName(name)
              // If the name contains a data type postfix, we create a dummy filter
              // definition on the fly. This definition does not contain e.g. the units
              // and descriptions, but is a workaround that allow the quantity to be used
              // as long as there is data stored for it.
              if (dtype) {
                const postFixMap: any = {
                  int: DType.Int,
                  float: DType.Float,
                  datetime: DType.Timestamp,
                  str: DType.String,
                  bool: DType.Boolean,
                }
                dtype = postFixMap[dtype]
                const params = {
                  name: name,
                  quantity: name,
                  aggregatable: new Set([
                    DType.String,
                    DType.Enum,
                    DType.Boolean,
                  ]).has(dtype),
                  repeats: true,
                  dtype: dtype,
                }
                const definition = new Filter(
                  undefined as any,
                  params,
                  undefined as any,
                )
                setFiltersData((old: any) => ({...old, [name]: definition}))
                // If no postfix is provided, we try to fetch the full definition from the API.
              } else {
                fetchSearchQuantityDefinition(name, api, queryClient)
                  .then((definition) => {
                    if (definition) {
                      setFiltersData((old: any) => ({
                        ...old,
                        [name]: definition,
                      }))
                    } else {
                      setError('Could not fetch search quantity.')
                    }
                  })
                  .catch((error) => {
                    console.log(error)
                    setError('Could not fetch search quantity.')
                  })
              }
            }
          }
        }, [name, searchQuantityDefinition, setFiltersData])

        return {
          searchQuantityDefinition,
          loading: !searchQuantityDefinition && !!name && !error,
          error,
        }
      }

      /**
       * Hook that returns a function for parsing a single filter key, value pair
       * into a form that is supported by the GUI. The parsing depends on the
       * SearchContext as filters may define a custom deserialization function and
       * only certain filters may be available.
       * */
      const useParseQuery = () => {
        const [filtersData, setFiltersData] = useRecoilState(
          filtersDataState,
        ) as any
        return useCallback(
          async (key: any, value: any, path: any, multiple: any) => {
            const definition =
              filtersData[key] ||
              (await fetchSearchQuantityDefinition(key, api, queryClient))
            setFiltersData((old: any) => ({...old, [key]: definition}))
            return {
              value: parseQuery(
                key,
                value,
                {[key]: definition},
                units,
                path,
                multiple,
              ),
              definition,
            }
          },
          [filtersData, setFiltersData],
        )
      }

      /**
       * This hook will expose a function for setting the values of all filters.
       *
       * @returns An object containing a mapping from filter name to a boolean
       * indicating whether it is locked or not.
       */
      const useSetFilters = () => {
        return useSetRecoilState(filtersState)
      }

      /**
       * Used to update a single filter value with a dynamic name. Supports
       * callback and optionally also setting the queryMode.
       */
      const useUpdateFilter = () => {
        return useRecoilCallback(
          ({set}: any) =>
            ([key, value, queryMode]: any) => {
              set(queryFamily(key), value)
              if (queryMode) set(queryModesFamily(key), queryMode)
            },
          [],
        )
      }

      /**
       * Used to retrieve the currently set search suggestions.
       *
       * @returns Array containing the value and a function for setting it.
       */
      function useSearchSuggestionsValue() {
        return useRecoilValue(searchSuggestionsState)
      }

      /**
       * Used to set the currently set search suggestions.
       */
      function useSetSearchSuggestions() {
        return useSetRecoilState(searchSuggestionsState)
      }

      return {
        useFilterLocked,
        useFiltersLocked,
        useFiltersLockedState,
        useFilterValue,
        useSetFilter,
        useFilterState,
        useFilters,
        useResetFilters,
        useQueryString,
        useQueryModes,
        aggsFamily,
        useWidgetValue,
        useSetWidget,
        useWidgetState,
        useWidgetsValue,
        useWidgetsState,
        useAddWidget,
        useRemoveWidget,
        useResetWidgets,
        useAgg,
        useSearchQuantityDefinition,
        useParseQuery,
        useSetFilters,
        useUpdateFilter,
        useQuery,
        useSearchSuggestionsValue,
        useSetSearchSuggestions,
        useFilterNames: () => useRecoilValue(filterNamesState),
        useFiltersData: () => useRecoilValue(filtersDataState),
        useFilterMaps: () => useRecoilValue(filterMapsState),
        useSetFiltersData: () => useSetRecoilState(filtersDataState),
        useAggs: () => useRecoilValue(aggsState),
        useSetAggsResponse: () => useSetRecoilState(aggsResponseState),
        usePagination: () => useRecoilValue(paginationState),
        useSetPagination: () => useSetRecoilState(paginationState),
        usePaginationState: () => useRecoilState(paginationState),
        useIsMenuOpen: () => useRecoilValue(isMenuOpenState),
        useSetIsMenuOpen: () => useSetRecoilState(isMenuOpenState),
        useEditQuery: () => useRecoilValue(editQueryState),
        useSetEditQuery: () => useSetRecoilState(editQueryState),
        useIsCollapsed: () => useRecoilValue(isCollapsedState),
        useSetIsCollapsed: () => useSetRecoilState(isCollapsedState),
        useIsStatisticsEnabled: () => useRecoilValue(isStatisticsEnabledState),
        useSetIsStatisticsEnabled: () =>
          useSetRecoilState(isStatisticsEnabledState),
        useApiQuery: () => useRecoilValue(apiQueryState),
        useSetApiQuery: () => useSetRecoilState(apiQueryState),
        useApiData: () => useRecoilValue(apiDataState),
        useSetApiData: () => useSetRecoilState(apiDataState),
        useSearchError: () => useRecoilValue(searchErrorState),
        useSetSearchError: () => useSetRecoilState(searchErrorState),
        useResults,
        useClearResults,
        useSetResults: () => useSetRecoilState(resultsState),
        useResultsUsed: () => useRecoilValue(resultsUsedState),
        useSetResultsUsed: () => useSetRecoilState(resultsUsedState),
        useRequired: () => useRecoilValue(requiredState),
      }
    }, [
      api,
      queryClient,
      units,
      contextID,
      initialQuery,
      initialSearchQuantities,
      initialFilterAbbreviations,
      initialFiltersLocked,
      requiredWithColumns,
      initialPagination,
      dashboard,
      initialAggs,
      id,
      suggestionHistorySize,
    ])

    const setResults = useSetResults()
    const setSearchError = useSetSearchError()
    const setApiData = useSetApiData()
    const setApiQuery = useSetApiQuery()
    const filters = useFilterNames()
    const filtersData = useFiltersData()
    const {filterAbbreviations, filterFullnames} = useFilterMaps() as any
    const [pagination, setPagination] = usePaginationState()
    const updateAggsResponse = useSetAggsResponse()
    const aggs = useAggs()
    const query = useQuery()
    const queryModes = useQueryModes()
    const filtersLocked = useFiltersLocked()
    const required = useRequired()
    const resultsUsed = useResultsUsed()

    /**
     * This function is used to sync up API calls so that they update the search
     * context state in the same order as they were originally issued.
     *
     * As we cannot guarantee the order in which the API calls finish, we push all
     * calls into a queue. The queue makes sure that API calls get resolved in the
     * original order not matter how long the actual call takes.
     */
    const resolve = useCallback(
      (prop: any) => {
        const {
          response,
          error,
          timestamp,
          queryChanged,
          paginationChanged,
          search,
          aggsToUpdate,
          callbackAgg,
          callbackHits,
          global,
          requestID,
        } = prop
        const next = apiQueue.current[0]
        if (next !== timestamp) {
          apiMap.current[timestamp] = prop
          return
        }

        const isObsolete =
          global &&
          (queryChanged || paginationChanged) &&
          requestID !== latestResultsRequest.current

        if (isObsolete) {
          callbackAgg?.(undefined, undefined, false)
          callbackHits?.(undefined, undefined, false, search)
        } else if (error) {
          callbackAgg?.(undefined, error, true)
          callbackHits?.(undefined, error, true, search)
        } else {
          const data = response.response

          // Update the aggregations if new aggregation data is received. The old
          // aggregation data is preserved and new information is updated.
          if (!isEmpty(data.aggregations)) {
            const newAggs = convertAggAPIToGUI(
              data.aggregations,
              aggsToUpdate,
              filtersData,
            )
            callbackAgg?.(newAggs, undefined, true)
          } else {
            callbackAgg?.(undefined, undefined, false)
          }
          // Update the query results if new data is received.
          if (queryChanged || paginationChanged) {
            paginationResponse.current = data.pagination
            const newResults = {
              response: response,
              pagination: combinePagination(search.pagination, data.pagination),
              setPagination: setPagination,
            }
            callbackHits?.(newResults, undefined, true, search)
          } else {
            callbackHits?.(undefined, undefined, false, search)
          }
        }
        // Remove this query from queue and see if next can be resolved.
        apiQueue.current.shift()
        const nextTimestamp = apiQueue.current[0]
        const nextResolve = apiMap.current[nextTimestamp]
        if (nextResolve) {
          delete apiMap.current[nextTimestamp]
          resolve(nextResolve)
        }
      },
      [setPagination, filtersData],
    )

    /**
     * Function that preprocesses API call requests and finally performs the
     * actual API call.
     *
     * All of the heavier pre-processing, checking, etc. should be done in this
     * function, as it is the final one that gets called after the debounce
     * interval.
     *
     * @param {bool} global Whether the api call is made in the global context
     * that introduces a series of optimizations by keeping track of the previous
     * queries. Should be false when making API calls that should not affect the
     * global context, e.g. when just getting hits with a different pagination etc.
     */
    const apiCall = useCallback(
      (
        query: any,
        aggs: any,
        pagination: any,
        required: any,
        resultsUsed: any,
        queryChanged: any,
        paginationChanged: any,
        updateAggs: any,
        callbackAgg: any = undefined,
        callbackHits: any = undefined,
        global: any = true,
        options: SearchCallOptions = {},
      ) => {
        if (!api) return

        // Gather aggregations that need to be updated (=require and API call), and
        // the ones that have changed (have changed but do not require an API call).
        const aggsToUpdate: any[] = []
        const aggsChanged: any[] = []
        for (const [key, agg] of Object.entries(aggs) as Array<[string, any]>) {
          if (agg.update) {
            aggsToUpdate.push(key)
          }
          if (agg.changed) {
            aggsChanged.push(key)
          }
        }
        const apiQuery: any = {...query}
        if (filterDefaults) {
          for (const [key, value] of Object.entries(filterDefaults)) {
            if (isNil(query[key])) {
              apiQuery[key] = value
            }
          }
        }

        // The locked filters are applied as a parallel AND query. This is the only
        // way to consistently apply them. If we mix them inside 'regular' filters,
        // they can be accidentally overwritten with an OR statement.
        const customQuery = convertQueryGUIToAPI(
          apiQuery,
          filtersData,
          queryModes,
        )
        const lockedQuery = convertQueryGUIToAPI(
          filtersLocked,
          filtersData,
          queryModes,
        )

        let finalQuery: any = customQuery
        if (!isEmpty(lockedQuery)) {
          finalQuery = {
            and: [finalQuery, lockedQuery],
          }
        }

        // TODO: This is just a temp hack to somehow allow filter queries with ands/ors
        if (query.custom_quantities) {
          finalQuery = {
            and: [finalQuery, query.custom_quantities],
          }
        }

        const search: any = {
          owner: (filtersLocked as any)?.visibility || apiQuery.visibility,
          query: finalQuery,
          aggregations: convertAggGUIToAPI(aggs, filtersData),
          pagination: convertPaginationGUItoAPI(pagination, filtersData),
          required: convertRequiredGUItoAPI(required, filtersData),
        }

        // When aggregations have changed but the query has not, we request only the
        // aggregation data without any hits. Also if results are not needed, we
        // don't return them.
        if (
          (updateAggs && !queryChanged && !paginationChanged) ||
          !resultsUsed
        ) {
          search.pagination = {page_size: 0}
          search.required = {include: []}
        }

        // If query changes or the pagination changes without page_after_value
        // changing, we request the first page. This is a simple way ensure that
        // results are consistent.
        if (
          queryChanged ||
          (paginationChanged &&
            pagination.page_after_value &&
            pagination.page_after_value ===
              paginationResponse.current.page_after_value)
        ) {
          search.pagination.page_after_value = undefined
          search.pagination.next_page_after_value = undefined
        }

        if (global) {
          // When the query changes, information about the most recent agg update (no
          // matter if it causes an API call or not) gets stored. When the query has
          // not changed, the last agg that caused an actual API call is added to the
          // existing list. This way previous aggregation data can be re-used.
          if (queryChanged) {
            updatedAggsMap.current = Object.fromEntries(
              aggsChanged.map((key) => [key, aggs[key]]),
            )
          } else {
            aggsToUpdate.forEach((key) => {
              updatedAggsMap.current[key] = aggs[key]
            })
          }

          // The list of updated filters are always reset.
          updatedFilters.current = new Set()
          // An aggregation-only request made before a results consumer mounts
          // must not make the first hits request look already satisfied.
          if (resultsUsed) {
            firstLoad.current = false
            oldQuery.current = query
            oldPagination.current = pagination
          }
        }

        const timestamp = Date.now()
        const requestID =
          global && (queryChanged || paginationChanged)
            ? ++latestResultsRequest.current
            : undefined

        // Keep the current rows visible while a cursor page is loading, but
        // expose the in-flight state so the table can prevent a second request.
        if (global && resultsUsed && paginationChanged) {
          setResults((old: any) => ({
            ...(old || {}),
            loading: true,
          }))
        }

        apiQueue.current.push(timestamp)
        setApiQuery(search?.query)
        queryClient
          .fetchQuery(getSearchEntriesOptions(api, search, options.noLoading))
          .then((response: any) => {
            return resolve({
              response,
              timestamp,
              queryChanged,
              paginationChanged,
              search,
              aggsToUpdate,
              callbackAgg,
              callbackHits,
              global,
              requestID,
            })
          })
          .catch((error: any) => {
            resolve({
              error,
              timestamp,
              queryChanged,
              paginationChanged,
              search,
              aggsToUpdate,
              callbackAgg,
              callbackHits,
              global,
              requestID,
            })
          })
      },
      [
        filtersData,
        filterDefaults,
        filtersLocked,
        api,
        queryClient,
        resolve,
        queryModes,
        setApiQuery,
        setResults,
        setSearchError,
      ],
    )

    // This is a debounced version of apiCall.
    const apiCallDebounced = useMemo(
      () => debounce(apiCall, debounceTime),
      [apiCall],
    )

    /**
     * Intermediate function that should primarily be used when trying to perform
     * an API call. Ensures that ensures that:
     * - Calls are debounced when necessary
     * - API calls are made only if necessary
     */
    const apiCallInterMediate = useCallback(
      (
        query: any,
        aggs: any,
        pagination: any,
        required: any,
        resultsUsed: any = true,
        callbackAgg: any = undefined,
        callbackHits: any = undefined,
        forceUpdate: any = false,
        global: any = true,
        options: SearchCallOptions = {},
      ) => {
        if (disableUpdate.current) {
          disableUpdate.current = false
          return
        }

        // Determine which parts need to be updated. Due to the queueing mechanism
        // we can instantly update the reference to contain the latest information
        // about what will be updated by this query. This ensures that the next query
        // immediately knows the current state even before the API call is finished
        // (or even if no API call is made).
        // The query is compared by value, not only by identity: derived state
        // can recompute into a fresh but identical object (e.g. when a
        // kept-alive search page is re-activated, see KeepAliveOutlet), and
        // that must not reset the search results.
        const queryChanged = forceUpdate
          ? true
          : query !== oldQuery.current && !isEqual(query, oldQuery.current)
        const paginationChanged = pagination !== oldPagination.current
        const [reducedAggs, updateAggs] = reduceAggs(
          aggs,
          updatedAggsMap.current,
          queryChanged,
          updatedFilters.current,
          filtersData,
        )

        // If results are needed and query and pagination have not changed and
        // aggregations do not need to be updated, no update is necessary. The API
        // calls is made immediately when requesting the first set of results, when
        // the pagination changes or when only aggregations need to be updated.
        // Otherwise it is debounced.
        if (
          (resultsUsed && (paginationChanged || queryChanged)) ||
          updateAggs
        ) {
          if (firstLoad.current || paginationChanged || !queryChanged) {
            apiCall(
              query,
              reducedAggs,
              pagination,
              required,
              resultsUsed,
              queryChanged,
              paginationChanged,
              updateAggs,
              callbackAgg,
              callbackHits,
              global,
              options,
            )
          } else {
            apiCallDebounced(
              query,
              reducedAggs,
              pagination,
              required,
              resultsUsed,
              queryChanged,
              paginationChanged,
              updateAggs,
              callbackAgg,
              callbackHits,
              global,
              options,
            )
          }
        } else {
          callbackAgg?.(undefined, undefined, false)
          callbackHits?.(undefined, undefined, false, undefined)
        }
      },
      [apiCall, apiCallDebounced, filtersData],
    )

    const handleAggsResponse = useCallback(
      (data: any, error: any, update: any) =>
        update && !error && updateAggsResponse(data),
      [updateAggsResponse],
    )

    const handleHitsResponse = useCallback(
      (results: any, error: any, update: any, search: any) => {
        if (!update) return
        if (error) {
          setSearchError(getSearchErrorMessage(error))
          setResults({pagination: {}, loading: false})
          return
        }

        setSearchError(undefined)
        setApiData(results.response)
        const normalized = normalizeSearchResults(results)
        const extend = search?.pagination?.page_after_value
        setResults((old: any) => {
          const newResults: any = old ? {...old} : {}
          const duplicatePage =
            !!extend && old?.pagination?.page_after_value === extend
          if (extend && !duplicatePage) {
            newResults.data = appendUniqueSearchResults(
              newResults.data || [],
              normalized.data,
            )
          } else if (extend) {
            newResults.data = newResults.data || []
          } else {
            newResults.data = normalized.data
          }
          newResults.pagination = combinePagination(
            search.pagination,
            normalized.pagination,
          )
          newResults.setPagination = setPagination
          newResults.loading = false
          return newResults
        })
      },
      [setPagination, setResults, setSearchError, setApiData],
    )

    // The arguments of the latest search, used to repeat it on refresh
    const latestSearch = useRef({
      query,
      aggs,
      pagination,
      required,
      resultsUsed,
    })

    // When query, aggregation or pagination changes, update the search context
    useEffect(() => {
      latestSearch.current = {query, aggs, pagination, required, resultsUsed}
      apiCallInterMediate(
        query,
        aggs,
        pagination,
        required,
        resultsUsed,
        handleAggsResponse,
        handleHitsResponse,
        false,
        true,
      )
    }, [
      query,
      aggs,
      pagination,
      required,
      resultsUsed,
      apiCallInterMediate,
      handleAggsResponse,
      handleHitsResponse,
    ])

    // Repeats the latest search, e.g. when the searched data has changed
    const refresh = useCallback(
      (options?: SearchCallOptions) => {
        const {query, aggs, pagination, required, resultsUsed} =
          latestSearch.current
        apiCallInterMediate(
          query,
          aggs,
          pagination,
          required,
          resultsUsed,
          handleAggsResponse,
          handleHitsResponse,
          true,
          true,
          options,
        )
      },
      [apiCallInterMediate, handleAggsResponse, handleHitsResponse],
    )

    // The context contains a set of functions that can be used to hook into
    // different data.
    const values = useMemo(() => {
      // Hook for imperatively requesting aggregation data. By using this hook you
      // can track the state of individual calls and perform callbacks.
      const useAggCall = (name: any, id: any) => {
        const key = useMemo(() => `${name}:${id}`, [name, id])
        const query = useQuery()
        const pagination = usePagination()
        const required = useRequired()
        const resultsUsed = useResultsUsed()
        const setAgg = useSetRecoilState(aggsFamily(key))

        /**
         * @param {number} size The new aggregation size
         * @param {string} id Identifier for this call
         * @param {function} callback: Function that returns an array containing the
         * new aggregation response and an error if one was encountered. Returns the
         * special value 'undefined' for the response if no update was necessary.
         */
        const aggCall = useCallback(
          (config: any, callback: any) => {
            const aggs: any = {[key]: {...config, update: true}}
            apiCallInterMediate(
              query,
              aggs,
              pagination,
              required,
              resultsUsed,
              (response: any, error: any, update: any) => {
                if (update && !error) {
                  updateAggsResponse(response)
                }
                callback(response && response[key], error, update)
              },
              undefined,
              false,
              true,
            )

            // We also need to update aggregation request state, otherwise the
            // subsequent calls will not be able to know what was done by this call.
            // To do this without triggering another API call, we disable API updates
            // for one cycle.
            disableUpdate.current = true
            aggs[key].update = false
            setAgg(aggs[key])
          },
          [key, query, pagination, required, resultsUsed, setAgg],
        )

        return aggCall
      }

      /**
       * Hook for fetching an independent set of hits based on the currently set
       * filters.
       *
       * @param {string} id Unique identified for this set of hits
       * @param {object} required The required field of the API call
       * @param {object} pagination The API pagination
       *
       * @returns {Array} Array of hit objects.
       */
      const useHits = (
        _id: any = 'default',
        required: any,
        pagination: any,
        callback: any,
      ) => {
        const [results, setResults] = useState<any>()
        const initialRequest = useRef(true)
        const query = useQuery()
        // Unique request identifier for this hook instance, used as a key in the batch queue.
        const requestID = useRef(Symbol(String(_id)))

        // Update hits when query, includes, excludes or pagination change.
        // Whenever a change is detected, this registers/updates the request configuration,
        // resets the debounce timer, and schedules a batch run. When the timer fires, all
        // active requests are grouped into minimal batches, executed in parallel, and
        // the results are distributed back via each request's receive callback.
        useEffect(() => {
          const currentRequestID = requestID.current
          const request = {
            active: true,
            query,
            pagination: convertPaginationGUItoAPI(pagination, filtersData),
            required: convertRequiredGUItoAPI(required, filtersData),
            receive: (results: any, error: any, update: any) => {
              if (request.active) {
                if (!error && update) {
                  setResults(results.response.response?.data)
                }
                callback(results, error, update)
              }
            },
          }
          hitsRequests.current.set(currentRequestID, request)

          if (hitsBatchTimer.current) {
            clearTimeout(hitsBatchTimer.current)
          }
          const requestDelay = initialRequest.current ? 0 : debounceTime
          hitsBatchTimer.current = setTimeout(() => {
            initialRequest.current = false
            hitsBatchTimer.current = undefined
            const pendingRequests = [...hitsRequests.current.values()].filter(
              (request) => request.active,
            )
            hitsRequests.current.clear()

            for (const batch of createHitsRequestBatches(pendingRequests)) {
              apiCall(
                batch.query,
                {},
                batch.pagination,
                batch.required,
                true,
                true,
                true,
                false,
                undefined,
                (results: any, error: any, update: any) => {
                  for (const request of batch.requests) {
                    request.receive(results, error, update)
                  }
                },
                false,
              )
            }
          }, requestDelay)

          // Clean up the request when the component unmounts or dependencies change.
          // Deactivates and removes the request, and cancels the batch timer if no other active
          // requests are pending.
          return () => {
            request.active = false
            if (hitsRequests.current.get(currentRequestID) === request) {
              hitsRequests.current.delete(currentRequestID)
            }
            const hasPendingRequests = [...hitsRequests.current.values()].some(
              (pendingRequest) => pendingRequest.active,
            )
            if (!hasPendingRequests && hitsBatchTimer.current) {
              clearTimeout(hitsBatchTimer.current)
              hitsBatchTimer.current = undefined
            }
          }
        }, [query, required, pagination, callback])

        return results
      }

      /**
       * Hook that can be used to fetch search suggestions stored in the local
       * device.
       * */
      const useSearchSuggestions = (input: any, size: any = 5) => {
        const suggestions = useSearchSuggestionsValue() as any[]
        const suggestionFilter = useMemo(() => {
          const sugg: any = getSuggestions(
            suggestions,
            0,
            (suggestion: any) => suggestion.input,
          )
          return sugg.filter
        }, [suggestions])

        return input.trim() === ''
          ? suggestions.slice(0, size)
          : suggestionFilter(input).slice(0, size)
      }

      /**
       * Hook for pushing new suggestion values to the search context. New values
       * are pushed to the top of the list, and if the suggestion already exists,
       * it is simply pulled to the top.
       * */
      const usePushSearchSuggestion = () => {
        const setSuggestions = useSetSearchSuggestions()
        return useCallback(
          (suggestion: any) => {
            setSuggestions((old: any[]) => {
              let newSuggestions = old.filter((x) => x.key !== suggestion.key)
              const newSuggestion = new SearchSuggestion(suggestion)
              newSuggestion.history = true
              newSuggestions = [newSuggestion, ...old].slice(
                0,
                suggestionHistorySize,
              )
              return newSuggestions
            })
          },
          [setSuggestions],
        )
      }

      /**
       * Hook for deleting specific suggestion values from the search context
       * using the suggestion key.
       * */
      const useRemoveSearchSuggestion = () => {
        const setSuggestions = useSetSearchSuggestions()
        return useCallback(
          (key: any) => {
            setSuggestions((old: any[]) => {
              const newSuggestions = [...old].filter((x) => x.key !== key)
              return newSuggestions
            })
          },
          [setSuggestions],
        )
      }

      /**
       * Hook that returns a function for parsing an object containing filter
       * values into a form that is supported by the GUI. The parsing depends on
       * the SearchContext as filters may define a custom deserialization function
       * and only certain filters may be available.
       * */
      const useParseQueries = () => {
        return useCallback(
          (values: any) => parseQueries(values, filtersData, filterFullnames),
          [],
        )
      }

      return {
        columns,
        id,
        rows,
        menu,
        filters,
        filterData: filtersData,
        filterFullnames,
        filterAbbreviations,
        searchSyntaxes: initialSearchSyntaxes,
        useIsMenuOpen,
        useSetIsMenuOpen,
        useEditQuery,
        useSetEditQuery,
        useIsCollapsed,
        useSetIsCollapsed,
        useIsStatisticsEnabled,
        useSetIsStatisticsEnabled,
        useApiData,
        useApiQuery,
        useSearchError,
        useSetSearchError,
        useQuery,
        useQueryModes,
        useSetPagination,
        useParseQuery,
        useParseQueries,
        useSearchSuggestions,
        usePushSearchSuggestion,
        useRemoveSearchSuggestion,
        useFilterValue,
        useSetFilter,
        useFilterState,
        useFilters,
        useResetFilters,
        refresh,
        useFilterLocked,
        useFiltersLocked,
        useFiltersLockedState,
        useWidgetValue,
        useSetWidget,
        useWidgetState,
        useWidgetsValue,
        useWidgetsState,
        useAddWidget,
        useRemoveWidget,
        useResetWidgets,
        useQueryString,
        useResults,
        useClearResults,
        useHits,
        useAgg,
        useSearchQuantityDefinition,
        useAggCall,
        useSetFilters,
        useUpdateFilter,
        useSetFiltersData,
      }
    }, [
      id,
      rows,
      columns,
      menu,
      filters,
      filtersData,
      filterFullnames,
      filterAbbreviations,
      initialSearchSyntaxes,
      useIsMenuOpen,
      useSetIsMenuOpen,
      useEditQuery,
      useSetEditQuery,
      useIsCollapsed,
      useSetIsCollapsed,
      useIsStatisticsEnabled,
      useSetIsStatisticsEnabled,
      useFilterValue,
      useSetFilter,
      useFilterState,
      useFilters,
      useResetFilters,
      useFilterLocked,
      useFiltersLocked,
      useFiltersLockedState,
      useWidgetValue,
      useSetWidget,
      useWidgetState,
      useWidgetsValue,
      useWidgetsState,
      useAddWidget,
      useRemoveWidget,
      useResetWidgets,
      useQueryString,
      usePagination,
      useSetPagination,
      useResults,
      useClearResults,
      useResultsUsed,
      useRequired,
      useApiQuery,
      useApiData,
      useSearchError,
      useSetSearchError,
      useAgg,
      useSearchQuantityDefinition,
      useParseQuery,
      useAggs,
      useQuery,
      useQueryModes,
      useSetFilters,
      useUpdateFilter,
      apiCallInterMediate,
      refresh,
      apiCall,
      aggsFamily,
      updateAggsResponse,
      setPagination,
      setResults,
      setSearchError,
      setApiData,
      suggestionHistorySize,
      useSearchSuggestionsValue,
      useSetSearchSuggestions,
      useSetFiltersData,
    ])

    return (
      <searchContext.Provider value={values}>
        <SearchUrlInitialization
          initialFilterValues={initialFilterValues}
          initialSearchQuantities={initialSearchQuantities}
          api={api}
          units={units}
          useSetFiltersData={values.useSetFiltersData}
          useUpdateFilter={values.useUpdateFilter}
        />
        {children}
      </searchContext.Provider>
    )
  },
)

const SearchUrlInitialization = React.memo(
  ({
    initialFilterValues,
    initialSearchQuantities,
    api,
    units,
    useSetFiltersData,
    useUpdateFilter,
  }: any) => {
    const setFiltersData = useSetFiltersData()
    const updateFilter = useUpdateFilter()
    const queryClient = useQueryClient()

    useEffect(() => {
      if (!initialFilterValues) return
      Object.keys(initialFilterValues).forEach((name) => {
        if (!initialSearchQuantities[name]) {
          fetchSearchQuantityDefinition(name, api, queryClient)
            .then((definition) => {
              if (definition) {
                setFiltersData((old: any) => ({...old, [name]: definition}))
                const parsed = parseQuery(
                  name,
                  initialFilterValues[name],
                  {[name]: definition},
                  units,
                )
                updateFilter([name, parsed])
              }
            })
            .catch(() => {})
        }
      })
    }, [
      initialFilterValues,
      initialSearchQuantities,
      api,
      queryClient,
      setFiltersData,
      updateFilter,
      units,
    ])

    return null
  },
)

/**
 * Hook for accessing the current SearchContext.
 */
export function useSearchContext(): any {
  return useContext(searchContext)
}

/**
 * Parses a single filter value into a form that is supported by the GUI. This includes:
 * - Arrays are are transformed into Sets
 * - If multiple values are supported, scalar values are stored inside sets.
 * - Numerical values with units are transformed into Quantities.
 * - Custom serialization defined for the filter will be used if defined.
 *
 * @param {string} key Name of the filter or an operator name.
 * @param {any} value Value of the filter or operator
 * @param {object} filtersData All of the filters that are available
 * @param {object} units Unit system for unit conversion
 * @param {string} path The full path for the filter without an operator name.
 *
 * @returns {any} The filter value in a format that is suitable for the GUI.
 */
function parseQuery(
  key: any,
  value: any,
  filtersData: any,
  units: any = undefined,
  path: any = undefined,
  multiple: any = undefined,
): any {
  let newValue: any
  const fullPath = path ? `${path}.${key}` : key
  if (
    isArray(value) &&
    (filtersData[fullPath]?.section ||
      filtersData[fullPath]?.nested ||
      value.some(isPlainObject))
  ) {
    return value
      .filter((item: any) => isPlainObject(item))
      .map((item: any) =>
        parseQuery(key, item, filtersData, units, path, multiple),
      )
  }
  if (isPlainObject(value)) {
    newValue = {}
    for (const [keyInner, valueInner] of Object.entries(value)) {
      const valueConverted = parseQuery(
        keyInner,
        valueInner,
        filtersData,
        units,
        fullPath,
      )
      if (!isNil(valueConverted)) {
        newValue[keyInner] = valueConverted
      }
    }
  } else {
    // If the key is an operator, the filter name is read from the path.
    const opKeys = new Set(['lte', 'lt', 'gte', 'gt'])
    const isOperator = opKeys.has(key)
    const filterPath = isOperator ? path : fullPath
    if (!filtersData[filterPath]) {
      return value
    }
    multiple = multiple ?? filtersData[filterPath].multiple
    const deserializer =
      filtersData[filterPath]?.deserializer || ((v: any) => v)
    if (isArray(value) || isSet(value)) {
      newValue = new Set(
        (value as any[]).map((v: any) => deserializer(v, units)),
      )
    } else {
      newValue = deserializer(value, units)
      if (!isOperator && multiple) {
        newValue = new Set([newValue])
      }
    }
  }
  return newValue
}

/**
 * Cleans an entire query object into a form that is supported by the GUI. This
 * includes:
 * - Arrays are are transformed into Sets
 * - If multiple values are supported, scalar values are stored inside sets.
 * - Numerical values with units are transformed into Quantities.
 *
 * @param {object} query Query object to transform.
 * @param {object} filtersData All of the filters that are available
 * @param {object} units The desired unit system used when reading quantities.
 *
 * @returns {any} The filter object in a format that is suitable for the GUI.
 */
function parseQueries(
  query: any,
  filtersData: any,
  filterFullnames: any,
  units: any = undefined,
): any {
  const newQuery: any = {}
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      const newKey = filterFullnames[key] || key
      const valueGUI = parseQuery(newKey, value, filtersData, units)
      newQuery[newKey] = valueGUI
    }
  }
  return newQuery
}

/**
 * Converts a query object into a valid query string.
 *
 * @param {object} query Query object representing the currently active
 * filters in a search context.
 * @param {object} filtersData All of the filters that are available
 * @returns URL querystring, not encoded to improve readability.
 */
function convertQueryGUIToQS(
  query: any,
  filtersData: any,
  filterAbbreviations: any,
): any {
  // Used to recursively convert the query into a serializable format.
  function convert(key: any, value: any, path?: any): any {
    // If the key is an operator, the filter name is read from the path.
    const opKeys = new Set(['lte', 'lt', 'gte', 'gt'])
    const fullPath = path ? `${path}.${key}` : key
    const filterPath = opKeys.has(key) ? path : fullPath
    const filterData = filtersData[filterPath]
    let newValue: any
    if (
      isArray(value) &&
      (filterData?.section || filterData?.nested || value.some(isPlainObject))
    ) {
      newValue = (value as any[]).map((item: any) => convert(key, item, path))
    } else if (isPlainObject(value)) {
      newValue = {}
      for (const [keyInner, valueInner] of Object.entries(value)) {
        const valueConverted = convert(
          keyInner,
          valueInner,
          path ? fullPath : key,
        )
        newValue[keyInner] = valueConverted
      }
    } else {
      const serializer = filterData.serializerExact
      if (isArray(value)) {
        newValue = (value as any[]).map(serializer)
      } else if (value instanceof Set) {
        newValue = [...value].map(serializer)
      } else {
        newValue = serializer(value)
      }
    }
    return newValue
  }

  // The query is serialized first: locked items will not be displayed in the
  // URL
  const queryStringQuery: any = {}
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      const valueConverted = convert(key, value)
      if (!isNil(valueConverted)) {
        queryStringQuery[key] = valueConverted
      }
    }
  }

  return qs.stringify(queryStringQuery, {indices: false})
}

/**
 * Converts the contents of a query into a format that is suitable for the API.
 *
 * Should only be called when making the final API call, as during the
 * construction of the query it is much more convenient to store filters within
 * e.g. Sets.
 *
 * @param {number} query The query object.
 * @param {object} filtersData All of the filters that are available
 * @param {object} queryModes Query modes for filters
 *
 * @returns {object} A copy of the object with certain items cleaned into a
 * format that is supported by the API.
 */
function convertQueryGUIToAPI(
  query: any,
  filtersData: any,
  queryModes: any,
): any {
  const queryCustomized: any = {}
  if (!query) {
    return undefined
  }

  // Perform custom transformations. Note that these calls may add new keys to
  // the query.
  function customize(
    key: any,
    value: any,
    parent: any,
    subKey: any = undefined,
  ): any {
    const data = filtersData[key]

    // Global filters are not serialized into the API call.
    if (data?.global) return

    // Sections need to be recursively handled. Notice that we can't directly
    // write to an recoil Atom and create a new object for storing the values.
    const section = Boolean(
      data?.section ||
        data?.nested ||
        (isArray(value) && value.some(isPlainObject)),
    )
    if (section) {
      if (isArray(value)) {
        const groups = value
          .map((groupVal: any) => {
            if (!isPlainObject(groupVal)) return undefined
            const sectionData: any = {}
            for (const [keyNested, valueNested] of Object.entries(groupVal)) {
              customize(
                `${key}.${keyNested}`,
                valueNested,
                sectionData,
                keyNested,
              )
            }
            return isEmpty(sectionData) ? undefined : sectionData
          })
          .filter((g: any) => !isNil(g))
        if (groups.length === 1) {
          parent[key] = groups[0]
        } else if (groups.length > 1) {
          parent[key] = groups
        }
      } else {
        const sectionData: any = {}
        for (const [keyNested, valueNested] of Object.entries(value)) {
          customize(`${key}.${keyNested}`, valueNested, sectionData, keyNested)
        }
        parent[key] = sectionData
      }
      // Regular values are set directly to the parent. A custom setter may be
      // used.
    } else {
      const setter = data?.value?.set
      if (setter) {
        setter(queryCustomized, query, value)
      } else {
        parent[subKey || key] = value
      }
    }
  }
  for (const [k, v] of Object.entries(query)) {
    if (!isNil(v)) {
      customize(k, v, queryCustomized)
    }
  }

  // Create the API-compatible keys and values.
  const queryNormalized: any = {}
  for (const [k, v] of Object.entries(queryCustomized)) {
    const {quantity: filterName, op: queryMode} = parseOperator(k)
    let finalKey = filtersData[filterName]?.requestQuantity || filterName
    // Multi-group repeatable nested section -> emit independent `and` clauses
    if (
      isArray(v) &&
      (filtersData[filterName]?.section ||
        filtersData[filterName]?.nested ||
        v.some(isPlainObject))
    ) {
      const clauses = v
        .map((groupObj: any) =>
          convertQuerySingleGUIToAPI(groupObj, filterName, filtersData),
        )
        .filter((g: any) => !isNil(g) && !isEmpty(g))
        .map((g: any) => ({[finalKey]: g}))
      if (clauses.length === 1) {
        queryNormalized[finalKey] = clauses[0][finalKey]
      } else if (clauses.length > 1) {
        queryNormalized.and = [...(queryNormalized.and || []), ...clauses]
      }
      continue
    }
    const newValue = convertQuerySingleGUIToAPI(v, filterName, filtersData)
    let finalQueryMode = queryMode || queryModes?.[k]
    if (isNil(finalQueryMode) && isArray(newValue)) {
      finalQueryMode = filtersData[k]?.queryMode
    }
    finalKey = finalQueryMode ? `${finalKey}:${finalQueryMode}` : finalKey
    queryNormalized[finalKey] = newValue
  }

  return queryNormalized
}

/**
 * Cleans a single filter value into a form that is supported by the API. This includes:
 * - Sets are transformed into Arrays
 * - Quantities are converted to storage unit values
 * - Empty containers are set to undefined
 *
 * @param {any} value Filter value
 * @param {Filter} filter Filter object
 *
 * @returns {any} The filter value in a format that is suitable for the API.
 */
function convertQuerySingleGUIToAPI(
  value: any,
  name: any,
  filterData: any,
): any {
  const unit = filterData[name]?.unit || 'dimensionless'
  const convertItem = (item: any) =>
    item instanceof Quantity ? item.to(unit).value() : item

  if (value instanceof Set) {
    const newValue = Array.from(value).map(convertItem)
    return newValue.length ? newValue : undefined
  }

  if (value instanceof Quantity) {
    return value.to(unit).value()
  }

  if (isArray(value)) {
    const newValue = (value as any[]).map(convertItem)
    return newValue.length ? newValue : undefined
  }

  if (isPlainObject(value)) {
    const newValue = Object.entries(value).reduce((acc: any, [key, val]) => {
      const filterName = isPlainObject(val) ? `${name}.${key}` : name
      const apiValue = convertQuerySingleGUIToAPI(val, filterName, filterData)
      if (!isNil(apiValue)) acc[key] = apiValue
      return acc
    }, {})

    return isEmpty(newValue) ? undefined : newValue
  }

  return value
}

/**
 * Used to transform a GUI aggregation query into a form that is usable by the
 * API.
 *
 * @param {object} aggs The aggregation data as constructed by the GUI.
 * @param {object} updatedFilters Set of filters that were updated together with
 * this call.
 * @param {object} filtersData All of the filters that are available
 *
 * @returns {object} Aggregation query that is usable by the API.
 */
function convertAggGUIToAPI(aggs: any, filtersData: any): any {
  const apiAggs: any = {}
  for (const [key, agg] of Object.entries(aggs) as Array<[string, any]>) {
    const filterName = rsplit(key, ':', 1)[0]
    if (agg.update) {
      const exclusive = filtersData[filterName].exclusive
      const type = agg.type
      const apiAgg = apiAggs[key] || {}
      const aggSet = agg.set
      const finalAgg = aggSet ? aggSet(agg) : agg
      let finalQuantity = finalAgg.quantity || filterName

      // If the targeted quantity has a special requestQuantity, it is used in
      // the final API call.
      finalQuantity =
        filtersData[finalQuantity]?.requestQuantity || finalQuantity

      apiAgg[type] = {
        // Exclusive quantities (quantities that have one value per entry) are
        // always fetched with exclude_from_search
        exclude_from_search: exclusive,
        ...finalAgg,
        quantity: finalQuantity,
      }
      apiAggs[key] = apiAgg
    }
  }
  return apiAggs
}

/**
 * Used to transform an API aggregation result into a form that is usable by the
 * GUI.
 *
 * @param {object} aggs The aggregation data as returned by the API.
 * @param {array} aggsToUpdate The set of targeted filters. Needed because the keys
 * in the aggs dictionary may be different due to custom aggregation set/get.
 * @param {object} filtersData All of the filters that are available
 *
 * @returns {object} Aggregation result that is usable by the GUI.
 */
function convertAggAPIToGUI(
  aggs: any,
  aggsToUpdate: any,
  filtersData: any,
): any {
  if (isEmpty(aggs)) {
    return {}
  }

  // Perform custom transformations
  const aggsCustomized: any = {}
  for (const key of aggsToUpdate) {
    const filter_name = rsplit(key, ':', 1)[0]
    const aggConfig = aggs[key]
    if (!isNil(aggConfig)) {
      for (const [type, agg] of Object.entries(aggConfig) as Array<
        [string, any]
      >) {
        const aggGet = filtersData[filter_name]?.aggs?.[type]?.get
        const aggFinal = aggGet ? aggGet(agg) : agg
        // Add flag for if all terms have been returned, and the total number of
        // items. TODO: Could this total be given by the API directly?
        if (type === 'terms') {
          aggFinal.exhausted = aggFinal.size > aggFinal.data.length
          aggFinal.total = aggFinal.data.reduce(
            (a: number, b: any) => a + b.count,
            0,
          )
        }
        aggsCustomized[key] = aggFinal
      }
    }
  }
  return aggsCustomized
}

/**
 * Used to transform a GUI pagination call result into a form that is usable by the
 * API.
 *
 * @param {object} pagination The aggregation data as returned by the API.
 * @param {object} filtersData All of the filters that are available
 *
 * @returns {object} Pagination object that is usable by the API.
 */
function convertPaginationGUItoAPI(pagination: any, filtersData: any): any {
  if (!pagination) return {}
  const {
    total: _total,
    next_page_after_value: _nextPageAfterValue,
    ...requestPagination
  } = pagination
  return {
    ...requestPagination,
    order_by:
      filtersData[requestPagination.order_by]?.requestQuantity ||
      requestPagination.order_by,
  }
}

/**
 * Used to transform a GUI pagination call result into a form that is usable by the
 * API.
 *
 * @param {object} pagination The aggregation data as returned by the API.
 * @param {object} filtersData All of the filters that are available
 *
 * @returns {object} Pagination object that is usable by the API.
 */
function convertRequiredGUItoAPI(required: any, filtersData: any): any {
  if (!required) return {}
  return {
    ...required,
    include: required.include?.map(
      (name: any) => filtersData[name]?.requestQuantity || name,
    ),
    exclude: required.exclude?.map(
      (name: any) => filtersData[name]?.requestQuantity || name,
    ),
  }
}

/**
 * Goes through the given aggregations and compares then against the old results
 * and the current query to identify and return the aggregations that need to be
 * called.
 *
 * @param {object} aggs The current aggregation configuration.
 * @param {object} oldAggs Reduced aggregation config from latest finished query.
 * @param {bool} queryChanged Whether the query has changed.
 * @param {object} filtersData All of the filters that are available
 *
 * @returns {object} Reduced aggregation config.
 */
function reduceAggs(
  aggs: any,
  oldAggs: any,
  queryChanged: any,
  updatedFilters: Set<any>,
  filtersData: any,
): [any, boolean] {
  // Loop through the different aggregations for each quantity and see if any
  // of them need to be updated.
  const reducedAggs: any = {}
  let updateAggs = false
  for (const [key, agg] of Object.entries(aggs) as Array<[string, any]>) {
    const filter_name = rsplit(key, ':', 1)[0]
    if (!isBoolean(agg.update)) {
      throw Error(
        `It was not specified whether the aggregation ${key} should update or not.`,
      )
    }
    let update = agg.update
    let changed = agg.update

    // If the old aggregation data is a superset of the newly queried
    // aggregation data, and the query has not changed, there is no need to
    // update.
    const oldAgg = oldAggs?.[key]
    if (update && !queryChanged && oldAgg) {
      const aggParams: any = {...agg}
      const aggParamsOld: any = {...oldAgg}
      delete aggParams.changed
      delete aggParams.update
      delete aggParamsOld.changed
      delete aggParamsOld.update
      if (isEqual(aggParams, aggParamsOld)) {
        update = false
        changed = false
      } else if (!isNil(agg.size)) {
        delete aggParams.size
        delete aggParamsOld.size
        if (isEqual(aggParams, aggParamsOld) && oldAgg.size >= agg.size) {
          update = false
        }
      }
    }

    // If the filter is exclusive, and ONLY it has been modified in this
    // query, we do not update it's aggregation.
    const exclude = isNil(agg.exclude_from_search)
      ? filtersData[filter_name].exclusive
      : agg.exclude_from_search
    if (
      exclude &&
      updatedFilters.has(filter_name) &&
      updatedFilters.size === 1
    ) {
      update = false
    }

    // Create the new reduced version
    const newAgg = {...agg, update, changed}
    if (update) {
      updateAggs = true
    }
    reducedAggs[key] = newAgg
  }
  return [reducedAggs, updateAggs]
}

/**
 * Returns the final value that should be shown for the given filter.
 *
 * @param {*} def The quantity definition
 * @param {*} filter The current filter value in the search context
 * @param {*} filterLocked The current locked filter value in the search context
 * @param {*} initialValue Initial value that overrides any default specified in
 *   the FilterRegistry
 *
 * @returns The final value for the filter.
 */
export function getValue(
  def: any,
  filter: any,
  filterLocked: any,
  initialValue: any,
): any {
  const defaultValue = isNil(initialValue) ? def.default : initialValue
  const val = def.global && !isNil(filterLocked) ? filterLocked : filter
  return isNil(val) ? defaultValue : val
}

/**
 * Used to turn empty containers into undefined which is used to indicate that a
 * search filter has not been specified.
 */
function clearEmpty(value: any): any {
  function isEmptyInner(value: any): boolean {
    if (isPlainObject(value)) {
      return Object.values(value).every(isEmptyInner)
    } else if ((isSet(value) || isArray(value)) && size(value) === 0) {
      return true
    }
    return false
  }
  return isEmptyInner(value) ? undefined : value
}

/**
 * Returns a mapping from full filter names to their abbreviations
 * and vice-versa.
 */
function getAbbreviations(filterData: any): any {
  const abbreviations: any = {}
  const filterAbbreviations: any = {}
  const filterFullnames: any = {}
  const nameAbbreviationPairs = Object.keys(filterData).map((fullname) => {
    const {path, schema} = parseQuantityName(fullname)
    return [fullname, schema ? path : path.split('.').pop()]
  })
  for (const [fullname, abbreviation] of nameAbbreviationPairs) {
    const old = abbreviations[abbreviation]
    if (old === undefined) {
      abbreviations[abbreviation] = 1
    } else {
      abbreviations[abbreviation] += 1
    }
    filterAbbreviations[fullname] = fullname
    filterFullnames[fullname] = fullname
  }
  for (const [fullname, abbreviation] of nameAbbreviationPairs) {
    if (abbreviations[abbreviation] === 1) {
      filterAbbreviations[fullname] = abbreviation
      filterFullnames[abbreviation] = fullname
    }
  }
  return {filterAbbreviations, filterFullnames}
}

/**
 * Fetches the search quantity definition by querying the API for search quantities.
 * The fetch is routed through React Query's cache so repeated lookups for the
 * same name are served from the cache.
 */
async function fetchSearchQuantityDefinition(
  name: any,
  api: any,
  queryClient: QueryClient,
): Promise<any> {
  return queryClient.fetchQuery(getSearchQuantityDefinitionOptions(api, name))
}
