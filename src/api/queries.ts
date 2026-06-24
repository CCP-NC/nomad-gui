import {extractUiSchema} from '../components/actions/extractUiSchema'
import {getArchive} from '../components/archive/useArchive'
import {parseSectionPath} from '../components/archive/utils'
import {getRequired} from '../components/editor/utils'
import {defaultPagination} from '../components/routing/usePagination'
import {defaultFilterData} from '../components/search/FilterRegistry'
import {Pagination} from '../components/table/ControlledDataTable'
import type {ActionResponse, ActionSchema} from '../hooks/useActions'
import {AppApiModel, AppModel} from '../hooks/useApp'
import {Filter} from '../legacy/components/search/Filter'
import {
  DirectoryRequest,
  EntryRequest,
  MSectionRequest,
} from '../models/graphRequestModels'
import {
  DirectoryResponse,
  EntryMetadataResponse,
  EntryResponse,
  FileResponse,
  GraphResponse,
  MSectionResponse,
  UploadResponse as ProjectResponse,
  UserResponse,
} from '../models/graphResponseModels'
import {GraphUserGroupResponse} from '../models/groupTypes'
import {InfoModel} from '../models/infoModels'
import {PersonalAccessTokenListResponse} from '../models/patModels'
import {EntryReferencesQueryResponse} from '../pages/entry/EntryConnectivity'
import {ProcessingLog} from '../pages/entry/EntryLogs'
import {GroupsTableData} from '../pages/groups/GroupsTable'
import {GroupsSearch} from '../routes/groups'
import {ProjectsSearch} from '../routes/projects'
import {ProjectFilesSearch} from '../routes/projects/$projectId/files/$'
import {JSONObject} from '../utils/types'
import {Api, RequestBody} from './ApiContext'

const longStaleTime = 30 * 24 * 60 * 60 * 1000 // Month
const shortStaleTime = 30 * 1000 // 30 seconds
const actionInstanceRefetchInterval = 2000
// Temporary switch until backend fuzzy upload_name query support is available.
const enableProjectNameFuzzySearch = false

export type PersonalAccessTokenSummaryFilter =
  | 'all'
  | 'active'
  | 'revoked'
  | 'expired'
  | 'expiringSoon'

export type PersonalAccessTokensSearch = {
  order_by?: string
  order?: 'asc' | 'desc'
  page?: number
  page_size?: number
  search?: string
  summaryFilter?: PersonalAccessTokenSummaryFilter
}

export type ProjectsResponse = {
  data: ProjectResponse[]
  pagination: Pagination
}

export function getActionInstanceRefetchInterval(
  status?: string,
): number | false {
  const shouldPoll = status === 'RUNNING' || status === 'PENDING'
  return shouldPoll ? actionInstanceRefetchInterval : false
}

function getPersonalAccessTokenSortOrder(
  orderBy?: string,
  order?: 'asc' | 'desc',
) {
  const direction = order === 'asc' ? 'asc' : 'desc'

  switch (orderBy) {
    case 'name':
      return `name_${direction}`
    case 'expired_at':
      return `expires_${direction}`
    case 'last_used_at':
      return `last_used_${direction}`
    case 'created_at':
    default:
      return `created_${direction}`
  }
}

function applyPersonalAccessTokenSummaryFilter(
  params: URLSearchParams,
  summaryFilter: PersonalAccessTokenSummaryFilter = 'all',
) {
  if (summaryFilter === 'active') {
    params.set('state', 'active')
  }

  if (summaryFilter === 'revoked') {
    params.set('revoked', 'true')
  }

  if (summaryFilter === 'expired') {
    params.set('revoked', 'false')
    params.set('expires_before', new Date().toISOString())
  }

  if (summaryFilter === 'expiringSoon') {
    params.set('state', 'active')
    params.set('expires_after', new Date().toISOString())
    params.set(
      'expires_before',
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    )
  }
}

function buildPersonalAccessTokensQueryString(
  search: PersonalAccessTokensSearch = {},
  overrides: Partial<PersonalAccessTokensSearch> = {},
) {
  const params = new URLSearchParams()
  const page = overrides.page ?? search.page ?? defaultPagination.page
  const pageSize =
    overrides.page_size ?? search.page_size ?? defaultPagination.page_size
  const orderBy = overrides.order_by ?? search.order_by
  const order = overrides.order ?? search.order
  const searchValue = overrides.search ?? search.search
  const summaryFilter = overrides.summaryFilter ?? search.summaryFilter ?? 'all'

  params.set('page', String(page))
  params.set('page_size', String(pageSize))
  params.set('order_by', getPersonalAccessTokenSortOrder(orderBy, order))
  if (searchValue?.trim()) {
    params.set('search', searchValue.trim())
  }
  applyPersonalAccessTokenSummaryFilter(params, summaryFilter)

  return params.toString()
}

export function getEntryQuery(api: Api, entryId: string) {
  return {
    queryKey: ['entry', entryId],
    staleTime: shortStaleTime,
    queryFn: () => {
      const required = getRequired()
      return api.get<JSONObject>(
        `entries/${entryId}?${required.exclude.map((name) => `exclude=${name}`).join('&')}`,
      )
    },
    select: (data: JSONObject) => data.data as EntryMetadataResponse,
  }
}

export function getProjectsQuery(api: Api, search: ProjectsSearch) {
  return {
    queryKey: ['projects', search],
    staleTime: shortStaleTime,
    queryFn: () => {
      // TODO: There is probably a cleaner way to do this.
      const params = new URLSearchParams()
      if (search.order_by) params.append('order_by', search.order_by)
      if (search.order) params.append('order', search.order)
      if (search.page) params.append('page', String(search.page))
      if (search.page_size) params.append('page_size', String(search.page_size))
      if (search.upload_name?.trim()) {
        const uploadNameSearch = search.upload_name.trim()
        if (enableProjectNameFuzzySearch) {
          params.append(
            'upload_name',
            JSON.stringify({value: uploadNameSearch, type: 'fuzzy'}),
          )
        } else {
          params.append('upload_name', uploadNameSearch)
        }
      }
      if (search.owned) params.append('is_owned', String(search.owned))
      const queryString = params.toString()
      return api.get<ProjectsResponse>(
        `uploads${queryString ? `?${queryString}` : ''}`,
      )
    },
  }
}

export function getProjectQuery(
  api: Api,
  projectId: string,
  noLoading: boolean = true,
) {
  return {
    queryKey: ['project', projectId],
    staleTime: shortStaleTime,
    queryFn: () =>
      api.graph(
        {
          uploads: {
            [projectId]: {
              errors: '*',
              warnings: '*',
              upload_id: '*',
              upload_name: '*',
              process_status: '*',
              last_status_message: '*',
              processing_successful: '*',
              processing_failed: '*',
              published: '*',
              publish_time: '*',
              with_embargo: '*',
              embargo_length: '*',
              license: '*',
              upload_create_time: '*',
              complete_time: '*',
              main_author: {name: '*', user_id: '*'},
              coauthors: '*',
              reviewers: '*',
              coauthor_groups: '*',
              reviewer_groups: '*',
              writers: '*',
              writer_groups: '*',
              viewers: '*',
              viewer_groups: '*',
              process_running: '*',
              current_process: '*',
              n_entries: '*',
              doi: '*',
            },
          },
        },
        {
          noLoading,
        },
      ),
    select: (data: GraphResponse) =>
      data?.uploads?.[projectId] as ProjectResponse,
  }
}

export function getProjectFilesQuery(
  api: Api,
  projectId: string,
  path: string,
  search: ProjectFilesSearch,
  // 'full-tree': Will fetch the root and each node up to the target path
  // 'only-current-path': Only will fetch the target path
  mode: 'full-tree' | 'only-current-path',
  noLoading: boolean = false,
) {
  const segments = path ? path.split('/').filter(Boolean) : []

  let request
  if (mode == 'full-tree') {
    const createRequest = (): DirectoryRequest => ({
      m_request: {
        directive: 'resolved',
        pagination: {...defaultPagination, ...search},
        depth: 1,
      },
    })

    // Here we populate all the tree nodes between the root and
    // the target path with "m_request". This will allow us to
    // reconstruct the full file tree including each node and
    // the root.
    request = segments.reduceRight<DirectoryRequest>((acc, segment) => {
      const req = createRequest()
      return {[segment]: acc, ...req}
    }, createRequest())
  } else {
    const createRequest = (isLeaf: boolean): DirectoryRequest => ({
      m_request: {
        directive: isLeaf ? 'resolved' : 'plain',
        pagination: isLeaf
          ? {...defaultPagination, ...search}
          : {page_size: 1, page: 1},
        depth: 1,
      },
    })

    request = segments.reduceRight<DirectoryRequest>((acc, segment, index) => {
      const isLeaf = index === segments.length - 1
      const segmentRequest = isLeaf ? acc : createRequest(false)
      if (!isLeaf) {
        segmentRequest[segment] = acc
      }
      return isLeaf ? {[segment]: acc} : segmentRequest
    }, createRequest(true))
  }

  return {
    queryKey: ['project', projectId, 'files', path, search, mode],
    staleTime: shortStaleTime,
    queryFn: () =>
      api.graph(
        {
          uploads: {
            [projectId]: {
              files: request,
            },
          },
        },
        {noLoading},
      ),
    select: (data: GraphResponse) => {
      let files = (data?.uploads?.[projectId] as ProjectResponse).files!
      for (const segment of segments) {
        files = files?.[segment] as typeof files
      }
      return files as DirectoryResponse | FileResponse
    },
  }
}

export function createArchiveRequest(path?: string): EntryRequest {
  const request: MSectionRequest = {}
  let currentLevel: MSectionRequest = request
  const parts = parseSectionPath(`archive${path === '' ? '' : `/${path}`}`)

  for (let iPart = 0; iPart < parts.length; iPart++) {
    const part = parts[iPart]
    const isLastPart = iPart === parts.length - 1
    const iRequest: MSectionRequest = {
      m_request: {
        directive: 'plain',
        ...(isLastPart && {include_definition: 'both'}),
        m_def_format: 'short',
        depth: isLastPart ? 2 : 1,
      },
      m_def: {
        m_request: {
          directive: 'plain', // The 'plain' directive is not enough for resolving all definitions
        },
      },
    }
    currentLevel[part.name] = iRequest
    currentLevel = iRequest
  }

  return request as EntryRequest
}

export function getArchiveQuery(api: Api, entryId: string, path?: string) {
  return {
    queryKey: ['archive', entryId, path],
    staleTime: shortStaleTime,
    queryFn: async () => {
      const archive = getArchive(entryId as string, {
        entry_id: entryId as string,
      })
      const archivePath = path || ''
      const localValue =
        archivePath === ''
          ? archive.getValue('')
          : archive.getValue(archivePath)
      const localConflict =
        archivePath !== ''
          ? archive.conflictsWithChangeStack(archivePath)
          : undefined

      // If the user is navigating into a subsection that only exists in the local
      // unsaved archive state, the backend will not know that path yet and would
      // respond with 404. In that case we keep using the local archive data.
      if (localValue !== undefined && localConflict) {
        return {
          entries: {
            [entryId]: {
              archive: archive.getValue(''),
            },
          },
        } as GraphResponse
      }

      const request = createArchiveRequest(path)

      // If the request has already been made, we avoid redundant API calls
      // const archive = getArchive(entryId as string, {entry_id: entryId as string})
      // const requestMade = archive.hasRequestBeenMade(
      //   request.archive as MSectionRequest,
      // )
      // if (requestMade) return

      const response = await api.graph({
        entries: {
          [entryId]: request as EntryRequest,
        },
      })

      const archiveResponse = (response?.entries?.[entryId] as EntryResponse)
        ?.archive as EntryResponse
      const archiveRequest = request['archive'] as EntryResponse
      const rawArchiveResponse = (
        response.source?.entries?.[entryId] as EntryResponse
      )?.archive as MSectionResponse | undefined
      try {
        archive.startUpdate(archiveRequest as MSectionRequest)
        archive.commitUpdate(
          archiveResponse as MSectionResponse,
          response,
          rawArchiveResponse,
        )
      } catch (e) {
        archive.abortUpdate()
        throw e
      }

      return response
    },
  }
}

export function getArchiveQueryByRequired(
  api: Api,
  entryId: string,
  required: Record<string, unknown>,
) {
  return {
    queryKey: ['archive', entryId, 'required', required],
    staleTime: shortStaleTime,
    queryFn: () => api.post(`entries/${entryId}/archive/query`, {required}),
  }
}

export function getEntryLogsQuery(api: Api, entryId: string) {
  return {
    queryKey: ['logs'],
    staleTime: shortStaleTime,
    queryFn: () =>
      api.graph({entries: {[entryId]: {archive: {processing_logs: '*'}}}}),
    select: (data: GraphResponse) =>
      (data?.entries?.[entryId] as EntryResponse)?.archive
        ?.processing_logs as ProcessingLog[],
  }
}

export function getEntryReferencesQuery(
  api: Api,
  entryId: string,
  options?: {
    targetEntryIds?: string[]
    mode?: 'referencing' | 'referenced-by' | 'sample-history'
    enabled?: boolean
  },
) {
  const targetEntryIds = options?.targetEntryIds
  const mode =
    options?.mode ||
    (targetEntryIds !== undefined ? 'referencing' : 'referenced-by')
  const enabled = options?.enabled ?? true

  if (!enabled) {
    return {
      queryKey: ['entry-references', mode, entryId, 'disabled'],
      staleTime: Infinity,
      queryFn: () =>
        Promise.resolve({data: []} as EntryReferencesQueryResponse),
      select: (data: EntryReferencesQueryResponse) => data.data || [],
    }
  }

  const referencingTargetEntryIds = targetEntryIds ?? []
  if (mode === 'referencing' && referencingTargetEntryIds.length === 0) {
    return {
      queryKey: [
        'entry-references-referencing',
        entryId,
        referencingTargetEntryIds,
      ],
      staleTime: Infinity,
      queryFn: () =>
        Promise.resolve({data: []} as EntryReferencesQueryResponse),
      select: (data: EntryReferencesQueryResponse) => data.data || [],
    }
  }

  const filterQuery =
    mode === 'referencing'
      ? {'entry_id:any': referencingTargetEntryIds}
      : mode === 'sample-history'
        ? {
            'entry_references.target_entry_id': entryId,
            'section_defs.definition_qualified_name':
              'nomad.datamodel.metainfo.basesections.v1.Activity',
          }
        : {'entry_references.target_entry_id': entryId}

  const required = {
    include: ['entry_id', 'entry_name', 'entry_type', 'mainfile', 'upload_id'],
  }

  const pagination = {
    order_by: 'upload_create_time',
    order: 'desc' as const,
    page_size: 100,
  }

  const queryKey =
    mode === 'referencing'
      ? ['entry-references-referencing', entryId, referencingTargetEntryIds]
      : mode === 'sample-history'
        ? ['entry-references-sample-history', entryId]
        : ['entry-references-referenced-by', entryId]

  return {
    queryKey,
    staleTime: shortStaleTime,
    queryFn: () =>
      api.query(
        {
          owner: 'visible',
          query: filterQuery,
          required: required,
          pagination: pagination,
        },
        {returnRequest: false},
      ) as Promise<EntryReferencesQueryResponse>,
    select: (data: EntryReferencesQueryResponse) => data.data || [],
  }
}

export function getGroupsQuery(api: Api, search: GroupsSearch) {
  return {
    queryKey: ['groups', search],
    staleTime: shortStaleTime,
    queryFn: () => {
      // TODO: There is probably a cleaner way to do this.
      const params = new URLSearchParams()
      if (search.order_by) params.append('order_by', search.order_by)
      if (search.order) params.append('order', search.order)
      if (search.page) params.append('page', String(search.page))
      if (search.user_id) params.append('user_id', String(search.user_id))
      const queryString = params.toString()
      return api.get<GroupsTableData>(
        `groups${queryString ? `?${queryString}` : ''}`,
      )
    },
  }
}

export function getActionSchemasQuery(api: Api) {
  return {
    queryKey: ['action-schema'],
    staleTime: longStaleTime,
    queryFn: () => api.get('actions/schemas') as Promise<Array<ActionSchema>>,
    select: (data: ActionSchema[]): ActionSchema[] =>
      data.map((action) => ({
        ...action,
        uiSchema: extractUiSchema(action.json_schema),
      })),
  }
}

export function getActionInstanceQuery(api: Api, instanceId: string) {
  return {
    queryKey: ['action-instance', instanceId],
    staleTime: shortStaleTime,
    queryFn: () => api.get(`actions/${instanceId}`) as Promise<ActionResponse>,
  }
}

export function getActionLogsQuery(api: Api, instanceId: string) {
  const fallbackLogs = 'Waiting for logs to initialize...'
  return {
    queryKey: ['action-instance-logs', instanceId],
    staleTime: 0,
    gcTime: 0,
    retry: false,
    queryFn: async (): Promise<{logs: string; firstLine: number}> => {
      const response = await api.stream(
        `actions/${encodeURIComponent(instanceId)}/logs`,
      )
      if (response.status === 404) {
        return {logs: fallbackLogs, firstLine: 1}
      }
      if (!response.ok) {
        throw new Error(`Failed to fetch logs (${response.status})`)
      }

      const logs = await response.text()
      const firstLineRaw = response.headers.get('X-Log-First-Line')
      const firstLine = firstLineRaw ? Number.parseInt(firstLineRaw, 10) : 1
      return {
        logs,
        firstLine: Number.isFinite(firstLine) && firstLine > 0 ? firstLine : 1,
      }
    },
  }
}

const ACTION_EVENT_STREAM_CHECK_TIMEOUT_MS = 1500

export async function checkActionEventStreamAvailability(
  api: Api,
  instanceId: string,
) {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => {
    controller.abort()
  }, ACTION_EVENT_STREAM_CHECK_TIMEOUT_MS)
  let response: Response | undefined

  try {
    response = await api.stream(
      `actions/${encodeURIComponent(instanceId)}/events`,
      {
        signal: controller.signal,
        headers: {Accept: 'text/event-stream'},
      },
    )

    return response.ok
  } catch {
    return false
  } finally {
    window.clearTimeout(timeoutId)
    await response?.body?.cancel?.().catch(() => {})
    controller.abort()
  }
}

export function getActionEventStreamAvailabilityQuery(
  api: Api,
  instanceId: string,
) {
  return {
    queryKey: ['action-event-stream-availability', instanceId],
    staleTime: 60 * 1000,
    queryFn: () => checkActionEventStreamAvailability(api, instanceId),
  }
}

export function getUserQuery(api: Api, userId: string) {
  return {
    queryKey: ['users', userId],
    staleTime: shortStaleTime,
    queryFn: () => {
      return api.graph({
        users: {
          [userId]: '*',
        },
      })
    },
    select: (data: GraphResponse) => data?.users?.[userId] as UserResponse,
  }
}

export function getPersonalAccessTokensQuery(
  api: Api,
  search: PersonalAccessTokensSearch = {},
) {
  return {
    queryKey: ['personal-access-tokens', search],
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
    queryFn: () =>
      api.get<PersonalAccessTokenListResponse>(
        `auth/pats?${buildPersonalAccessTokensQueryString(search)}`,
      ),
  }
}

export function getGroupQuery(api: Api, groupId: string) {
  return {
    queryKey: ['group', groupId],
    staleTime: shortStaleTime,
    queryFn: () => {
      return api.graph({
        groups: {
          [groupId]: '*',
        },
      })
    },
    select: (data: GraphResponse) =>
      data?.groups?.[groupId] as GraphUserGroupResponse,
  }
}

export function getInfoQuery(api: Api) {
  return {
    queryKey: ['info'],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: () => api.get('info') as Promise<InfoModel>,
  }
}

export function getAppsQuery(api: Api) {
  return {
    queryKey: ['apps'],
    staleTime: longStaleTime,
    queryFn: () => api.get('apps/entry-points'),
    select: (data: unknown) =>
      Object.fromEntries(
        (data as {data: AppModel[]}).data.map((app) => [app.id, app]),
      ),
  }
}

function appResponseSelectFn(data: unknown) {
  return {
    app: (data as AppApiModel).app,
    searchQuantities: {
      ...Object.entries((data as AppApiModel).search_quantities).reduce(
        (acc, [key, def]) => {
          acc[key] = new Filter(undefined, def, undefined)
          return acc
        },
        {} as {[key: string]: Filter},
      ),
      ...defaultFilterData,
    },
  }
}

export function getAppQuery(api: Api, appPath?: string) {
  return {
    queryKey: ['app', appPath],
    staleTime: longStaleTime,
    queryFn: () => api.get<AppApiModel>(`apps/entry-points/${appPath}`),
    select: appResponseSelectFn,
  }
}

export function getSearchEntriesQuery(api: Api, search: RequestBody) {
  return {
    queryKey: ['search-entries', search],
    staleTime: shortStaleTime,
    queryFn: () => api.query(search, {returnRequest: true}),
  }
}

export function getSearchQuantityDefinitionQuery(api: Api, name: string) {
  return {
    queryKey: ['search-quantity-definition', name],
    staleTime: longStaleTime,
    queryFn: async () => {
      const response = await api.searchQuantities({
        query: {input: name},
        pagination: {page_size: 1, page: 1},
      })
      if (
        !Array.isArray(response) ||
        response.length !== 1 ||
        (response[0] as {quantity: string}).quantity !== name
      ) {
        throw Error(`Could not fetch search quantity definition for ${name}`)
      }
      return new Filter(undefined as never, response[0], undefined as never)
    },
  }
}

export function getDefaultAppQuery(api: Api, projectId: string) {
  const defaultApp = {
    label: 'Project Entries',
    path: 'entries',
    category: 'All',
    pagination: {
      order_by: 'entry_create_time',
      order: 'desc',
      page_size: 20,
    },
    columns: [
      {
        search_quantity: 'entry_create_time',
        selected: true,
        align: 'left',
      },
      {
        search_quantity: 'entry_name',
        selected: true,
        align: 'left',
      },
      {
        search_quantity: 'mainfile',
        selected: true,
        align: 'left',
      },
    ],
    filters_locked: {
      upload_id: [projectId],
    },
  }

  return {
    queryKey: [defaultApp],
    staleTime: longStaleTime,
    queryFn: () =>
      api.post('apps/validate', defaultApp as unknown as RequestBody),
    select: appResponseSelectFn,
  }
}
