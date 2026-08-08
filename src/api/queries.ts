import {infiniteQueryOptions, queryOptions} from '@tanstack/react-query'

import {extractUiSchema} from '../components/actions/extractUiSchema'
import {getArchive} from '../components/archive/useArchive'
import {parseSectionPath} from '../components/archive/utils'
import {Workflow} from '../components/editor/WorkflowViewer'
import {getRequired} from '../components/editor/utils'
import {addRequest} from '../components/editor/utils'
import {defaultPagination} from '../components/routing/usePagination'
import {defaultFilterData} from '../components/search/FilterRegistry'
import {Pagination} from '../components/table/ControlledDataTable'
import type {
  ActionPage,
  ActionResponse,
  ActionSchema,
} from '../hooks/useActions'
import {AppApiModel, AppModel} from '../hooks/useApp'
import type {EntrySchema} from '../hooks/useEntrySchemas'
import {type Tool, enableNewHubApi} from '../hooks/useNorthTools'
import {Filter} from '../legacy/components/search/Filter'
import {DatasetsResponse as RestDatasetsResponse} from '../models/datasetModels'
import {
  DirectoryRequest,
  EntryRequest,
  GraphRequest,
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
import {GraphUserGroupResponse, RestUserGroup} from '../models/groupTypes'
import {InfoModel} from '../models/infoModels'
import {EntryLayoutState} from '../models/layoutModels'
import type {OwnershipTransferResponse} from '../models/ownershipTransferResponseModels'
import {PersonalAccessTokenListResponse} from '../models/patModels'
import {EntryReferencesQueryResponse} from '../pages/entry/EntryConnectivity'
import {ProcessingLog} from '../pages/entry/EntryLogs'
import {GroupsTableData} from '../pages/groups/GroupsTable'
import {ProjectsSearch} from '../routes/projects'
import {ProjectFilesSearch} from '../routes/projects/$projectId/files/$'
import {
  Section,
  createMetainfoForResponse,
  getEntrySchemaSections,
  getSectionDefinitionId,
} from '../utils/metainfo'
import {
  fetchSchemaPackageForEntry,
  fetchSchemaPackagesBatch,
  getUploadedCreateDefinition,
  isPotentialSchemaPackageEntry,
} from '../utils/schemaPackages'
import {JSONObject} from '../utils/types'
import {Api, GraphResponseWithSource, RequestBody} from './ApiContext'
import {queryKeys} from './queryKeys'

const longStaleTime = 30 * 24 * 60 * 60 * 1000 // Month
const shortStaleTime = 30 * 1000 // 30 seconds
const actionInstanceRefetchInterval = 2000
// Temporary switch until backend fuzzy upload_name query support is available.
const enableProjectNameFuzzySearch = false

export const ACTIONS_DEFAULT_PAGE_SIZE = 20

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

/** Parameters accepted by the groups endpoint. */
export type GroupsQuery = {
  order_by?: string
  order?: 'asc' | 'desc'
  page?: number
  user_id?: string
}

export type ProjectsResponse = {
  data: ProjectResponse[]
  pagination: Pagination
}

export type ServerLayoutQueryData = {
  entry: EntryMetadataResponse & EntryLayoutState
  graph: GraphResponse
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

export function createAutoLayoutArchiveRequest(options?: {layoutId?: string}) {
  return {
    m_request: {
      directive: 'auto_from_layout',
      ...(options?.layoutId ? {layout_id: options.layoutId} : {}),
    },
    m_def: {
      m_request: {
        directive: 'plain',
        m_def_format: 'short',
      },
    },
  } as const
}

export function getEntryOptions(api: Api, entryId: string) {
  return queryOptions({
    queryKey: queryKeys.entry(entryId),
    staleTime: shortStaleTime,
    queryFn: async () => {
      const required = getRequired()
      const data = await api.get<JSONObject>(
        `entries/${entryId}?${required.exclude.map((name) => `exclude=${name}`).join('&')}`,
      )
      return data.data as EntryMetadataResponse
    },
  })
}

export function getEntryWithServerLayoutOptions(api: Api, entryId: string) {
  return queryOptions({
    queryKey: queryKeys.entryServerLayout(entryId),
    staleTime: shortStaleTime,
    // Resolved metainfo definitions form a cyclic object graph. React Query's
    // recursive structural sharing can therefore stall while comparing refetches.
    structuralSharing: false,
    queryFn: async (): Promise<ServerLayoutQueryData> => {
      const graph = await api.graph({
        entries: {
          [entryId]: {
            entry_id: '*',
            upload_id: '*',
            parser_name: '*',
            mainfile_path: '*',
            mainfile_key: '*',
            entry_create_time: '*',
            complete_time: '*',
            metadata: {
              entry_type: '*',
              entry_name: '*',
              entry_references: '*',
              section_defs: '*',
              last_processing_time: '*',
              nomad_version: '*',
              published: '*',
              with_embargo: '*',
              main_author: '*',
              coauthors: '*',
              reviewers: '*',
              coauthor_groups: '*',
              reviewer_groups: '*',
              writers: '*',
              writer_groups: '*',
              viewers: '*',
              viewer_groups: '*',
            },
            default_layout_id: '*',
            matching_layouts: '*',
            archive: createAutoLayoutArchiveRequest(),
          },
        },
      } satisfies GraphRequest)
      const entryResponse = graph.entries?.[entryId]
      if (!entryResponse || typeof entryResponse !== 'object') {
        throw new Error(`No graph response found for entry ${entryId}.`)
      }
      const graphEntry = entryResponse as EntryResponse & EntryLayoutState
      if (!graphEntry.metadata) {
        throw new Error(`No metadata returned for entry ${entryId}.`)
      }
      applyServerLayoutGraphResponse(entryId, graph)
      return {
        entry: {
          ...graphEntry.metadata,
          entry_id: graphEntry.entry_id,
          upload_id: graphEntry.upload_id,
          parser_name: graphEntry.parser_name,
          mainfile: graphEntry.mainfile_path,
          entry_create_time: graphEntry.entry_create_time,
          complete_time: graphEntry.complete_time,
          matching_layouts: graphEntry.matching_layouts,
          default_layout_id: graphEntry.default_layout_id,
          resolved_layout_id: graphEntry.resolved_layout_id,
          resolved_archive_request: graphEntry.resolved_archive_request,
        },
        graph,
      }
    },
  })
}

export function applyServerLayoutGraphResponse(
  entryId: string,
  graphResponse: GraphResponse,
  requestedArchiveRequest: MSectionRequest = createAutoLayoutArchiveRequest(),
  archiveOverride?: ReturnType<typeof getArchive>,
) {
  const entryData = graphResponse.entries?.[entryId] as
    | (EntryResponse & EntryLayoutState)
    | undefined
  if (!entryData?.archive) {
    return
  }

  const resolvedArchiveRequest =
    entryData.resolved_archive_request ?? requestedArchiveRequest
  const archive =
    archiveOverride ??
    getArchive(entryData.entry_id!, {
      entry_id: entryData.entry_id!,
      upload_id: entryData.upload_id!,
      mainfile_path: entryData.mainfile_path!,
    })
  const rawArchiveResponse = (
    (graphResponse as GraphResponse & {source?: GraphResponse}).source
      ?.entries?.[entryId] as EntryResponse | undefined
  )?.archive as MSectionResponse | undefined

  archive.startUpdate(resolvedArchiveRequest)
  archive.commitUpdate(
    entryData.archive as MSectionResponse,
    graphResponse,
    rawArchiveResponse,
    resolvedArchiveRequest === requestedArchiveRequest
      ? []
      : [requestedArchiveRequest],
  )
}

export function getProjectsOptions(api: Api, search: ProjectsSearch) {
  return queryOptions({
    queryKey: queryKeys.projects.list(search),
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
  })
}

export function getProjectOptions(
  api: Api,
  projectId: string,
  noLoading: boolean = true,
) {
  return queryOptions({
    queryKey: queryKeys.project.detail(projectId),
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
              doi: '*' as never,
              description: '*',
            },
          },
        },
        {
          noLoading,
        },
      ),
    select: (data: GraphResponse) =>
      data?.uploads?.[projectId] as ProjectResponse,
  })
}

export type OwnershipRequest = {
  transfer_id: string
  resource_type: 'upload' | 'group'
  resource_id: string
  resource_name?: string
  // Backward-compatible aliases used by existing project-specific callers.
  upload_id?: string
  upload_name?: string
  group_id?: string
  group_name?: string
  requested_by_user_id: string
  requested_at: string
}

export type OwnershipNotification = {
  resource_type: 'upload' | 'group'
  resource_id: string
  resource_name?: string
  // Backward-compatible aliases used by existing project-specific callers.
  upload_id?: string
  upload_name?: string
  group_id?: string
  group_name?: string
  event: 'refused' | string
  actor_user_id: string
  created_at: string
}

export type OwnershipNotificationsResponse = {
  requests: OwnershipRequest[]
  notifications: OwnershipNotification[]
}

export type OwnershipTransferState = {
  pending: boolean
  transfer_id?: string
  target_user_id?: string
  source_user_id?: string
}

export type OwnershipTransfersQueryParams = {
  direction?: 'incoming' | 'outgoing' | 'all'
  resource_id?: string
  state?: string
  resource_type?: 'upload' | 'group'
}

function buildOwnershipTransfersPath(
  params: OwnershipTransfersQueryParams = {},
) {
  const searchParams = new URLSearchParams()
  if (params.direction) {
    searchParams.set('direction', params.direction)
  }
  if (params.resource_id) {
    searchParams.set('resource_id', params.resource_id)
  }
  if (params.state) {
    searchParams.set('state', params.state)
  }
  searchParams.set('resource_type', params.resource_type ?? 'upload')

  const query = searchParams.toString()
  return `/ownership-transfers${query ? `?${query}` : ''}`
}

export function getOwnershipTransfersQuery(
  api: Api,
  params: OwnershipTransfersQueryParams = {},
) {
  return {
    queryKey: queryKeys.ownership.transfers.list(params),
    staleTime: shortStaleTime,
    queryFn: () =>
      api.get<OwnershipTransferResponse>(buildOwnershipTransfersPath(params)),
  }
}

export function getProjectOwnershipRequestsOptions(api: Api) {
  return {
    queryKey: queryKeys.ownership.requests,
    staleTime: shortStaleTime,
    queryFn: async () => {
      const [
        incomingUploadData,
        outgoingUploadRefusedData,
        incomingGroupData,
        outgoingGroupRefusedData,
      ] = await Promise.all([
        api.get<OwnershipTransferResponse>(
          buildOwnershipTransfersPath({
            direction: 'incoming',
            state: 'pending',
            resource_type: 'upload',
          }),
        ),
        api.get<OwnershipTransferResponse>(
          buildOwnershipTransfersPath({
            direction: 'outgoing',
            state: 'refused',
            resource_type: 'upload',
          }),
        ),
        api.get<OwnershipTransferResponse>(
          buildOwnershipTransfersPath({
            direction: 'incoming',
            state: 'pending',
            resource_type: 'group',
          }),
        ),
        api.get<OwnershipTransferResponse>(
          buildOwnershipTransfersPath({
            direction: 'outgoing',
            state: 'refused',
            resource_type: 'group',
          }),
        ),
      ])

      const requests: OwnershipRequest[] = []
      const notifications: OwnershipNotification[] = []

      for (const transfer of incomingUploadData.transfers ?? []) {
        requests.push({
          transfer_id: transfer.transfer_id,
          resource_type: 'upload',
          resource_id: transfer.resource_id,
          resource_name: transfer.resource_name,
          upload_id: transfer.resource_id,
          upload_name: transfer.resource_name,
          requested_by_user_id: transfer.source_user_id,
          requested_at: transfer.requested_at,
        })
      }

      for (const transfer of incomingGroupData.transfers ?? []) {
        requests.push({
          transfer_id: transfer.transfer_id,
          resource_type: 'group',
          resource_id: transfer.resource_id,
          resource_name: transfer.resource_name,
          group_id: transfer.resource_id,
          group_name: transfer.resource_name,
          requested_by_user_id: transfer.source_user_id,
          requested_at: transfer.requested_at,
        })
      }

      for (const transfer of outgoingUploadRefusedData.transfers ?? []) {
        notifications.push({
          resource_type: 'upload',
          resource_id: transfer.resource_id,
          resource_name: transfer.resource_name,
          upload_id: transfer.resource_id,
          upload_name: transfer.resource_name,
          event: 'refused',
          actor_user_id: transfer.actor_user_id || transfer.target_user_id,
          created_at: transfer.updated_at,
        })
      }

      for (const transfer of outgoingGroupRefusedData.transfers ?? []) {
        notifications.push({
          resource_type: 'group',
          resource_id: transfer.resource_id,
          resource_name: transfer.resource_name,
          group_id: transfer.resource_id,
          group_name: transfer.resource_name,
          event: 'refused',
          actor_user_id: transfer.actor_user_id || transfer.target_user_id,
          created_at: transfer.updated_at,
        })
      }

      return {requests, notifications}
    },
  }
}

export function getProjectOwnershipTransferStateOptions(
  api: Api,
  projectId: string,
) {
  return {
    queryKey: queryKeys.ownership.transferStateByResource('upload', projectId),
    staleTime: shortStaleTime,
    queryFn: async (): Promise<OwnershipTransferState> => {
      const data = await api.get<OwnershipTransferResponse>(
        buildOwnershipTransfersPath({
          direction: 'outgoing',
          resource_id: projectId,
          state: 'pending',
        }),
      )

      const transfer = data.transfers?.[0]
      if (!transfer) {
        return {pending: false}
      }

      return {
        pending: true,
        transfer_id: transfer.transfer_id,
        target_user_id: transfer.target_user_id,
      }
    },
  }
}

export function getGroupOwnershipTransferStateOptions(
  api: Api,
  groupId: string,
) {
  return {
    queryKey: queryKeys.ownership.transferStateByResource('group', groupId),
    staleTime: shortStaleTime,
    queryFn: async (): Promise<OwnershipTransferState> => {
      const data = await api.get<OwnershipTransferResponse>(
        buildOwnershipTransfersPath({
          direction: 'outgoing',
          resource_id: groupId,
          state: 'pending',
          resource_type: 'group',
        }),
      )

      const transfer = data.transfers?.[0]
      if (!transfer) {
        return {pending: false}
      }

      return {
        pending: true,
        transfer_id: transfer.transfer_id,
        target_user_id: transfer.target_user_id,
      }
    },
  }
}

export function getIncomingGroupOwnershipTransferStateOptions(
  api: Api,
  groupId: string,
) {
  return {
    queryKey: queryKeys.ownership.transferStateByResourceDirection(
      'group',
      groupId,
      'incoming',
    ),
    staleTime: shortStaleTime,
    queryFn: async (): Promise<OwnershipTransferState> => {
      const data = await api.get<OwnershipTransferResponse>(
        buildOwnershipTransfersPath({
          direction: 'incoming',
          resource_id: groupId,
          state: 'pending',
          resource_type: 'group',
        }),
      )

      const transfer = data.transfers?.[0]
      if (!transfer) {
        return {pending: false}
      }

      return {
        pending: true,
        transfer_id: transfer.transfer_id,
        target_user_id: transfer.target_user_id,
        source_user_id: transfer.source_user_id,
      }
    },
  }
}

export function getProjectFilesOptions(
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

  return queryOptions({
    queryKey: queryKeys.project.file(projectId, path, search, mode),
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
  })
}

export function getProjectReadmeOptions(api: Api, projectId: string) {
  return queryOptions({
    queryKey: queryKeys.project.readme(projectId),
    staleTime: shortStaleTime,
    queryFn: () =>
      api.get<string>(
        `/uploads/${projectId}/raw/README.md`,
        {responseType: 'text'},
        {noLoading: true},
      ),
  })
}

type EntryTypeAggregationResponse = {
  aggregations?: {
    entry_types?: {
      terms?: {data?: unknown[]}
    }
  }
}

export function getProjectEntryTypeCountOptions(api: Api, projectId: string) {
  return queryOptions({
    queryKey: queryKeys.project.entryTypeCount(projectId),
    staleTime: shortStaleTime,
    queryFn: async () => {
      const response = (await api.query(
        {
          owner: 'visible',
          query: {upload_id: [projectId]},
          aggregations: {
            entry_types: {
              terms: {quantity: 'entry_type', size: 10000},
            },
          },
        },
        {returnRequest: false},
      )) as EntryTypeAggregationResponse

      return response.aggregations?.entry_types?.terms?.data?.length ?? 0
    },
  })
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

/**
 * Fetches an entry's archive (or a subsection of it) and commits it into the
 * shared archive cache.
 *
 * Extracted from {@link getArchiveOptions} so that callers which need to
 * eagerly load a subsection (rather than using `useQuery`) can invoke it
 * directly. The full Graph response is used only while committing to Archive;
 * it is deliberately not returned to TanStack Query.
 */
export async function fetchArchive(api: Api, entryId: string, path?: string) {
  const archive = getArchive(entryId as string, {
    entry_id: entryId as string,
  })
  const archivePath = path || ''
  const localValue =
    archivePath === '' ? archive.getValue('') : archive.getValue(archivePath)
  const localConflict =
    archivePath !== ''
      ? archive.conflictsWithChangeStack(archivePath)
      : undefined

  // If the user is navigating into a subsection that only exists in the local
  // unsaved archive state, the backend will not know that path yet and would
  // respond with 404. In that case we keep using the local archive data.
  if (localValue !== undefined && localConflict) {
    return
  }

  const request = createArchiveRequest(path)

  // If the request has already been made, we avoid redundant API calls
  // const archive = getArchive(entryId as string, {entry_id: entryId as string})
  // const requestMade = archive.hasRequestBeenMade(
  //   request.archive as MSectionRequest,
  // )
  // if (requestMade) return

  let response: GraphResponseWithSource
  try {
    response = await api.graph({
      entries: {
        [entryId]: request as EntryRequest,
      },
    })
  } catch (error) {
    if (
      (error as {name?: string})?.name === 'CanceledError' ||
      (error as {code?: string})?.code === 'ERR_CANCELED' ||
      (error as {message?: string})?.message === 'Request aborted'
    ) {
      return
    }
    throw error
  }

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
}

export function getArchiveOptions(api: Api, entryId: string, path?: string) {
  const archivePath = path || ''
  return queryOptions({
    queryKey: queryKeys.archive.detail(entryId, path),
    staleTime: shortStaleTime,
    // Archive holds the response data. Keep only a small completion token in
    // the query cache so structural sharing never traverses Graph responses
    // containing resolved, cyclic metainfo definitions.
    queryFn: async () => {
      await fetchArchive(api, entryId, path)
      return {entryId, path: archivePath}
    },
    gcTime: 5 * 60 * 1000,
  })
}

export function getSchemaPackageOptions(api: Api, entryId: string) {
  return queryOptions({
    queryKey: queryKeys.schemaPackage.detail(entryId),
    staleTime: shortStaleTime,
    queryFn: async () =>
      (await fetchSchemaPackageForEntry(api, entryId, {forceRefresh: true})) ||
      null,
  })
}

export function getArchiveByRequiredOptions(
  api: Api,
  entryId: string,
  required: Record<string, unknown>,
) {
  return queryOptions({
    queryKey: queryKeys.archive.byRequired(entryId, required),
    staleTime: shortStaleTime,
    queryFn: () => api.post(`entries/${entryId}/archive/query`, {required}),
  })
}

export function getEntryLogsOptions(api: Api, entryId: string) {
  return queryOptions({
    queryKey: queryKeys.entryLogs(entryId),
    staleTime: shortStaleTime,
    // `select` transforms observer output but leaves the Graph response in
    // Query's cache. Extract here so the cache never receives it.
    queryFn: async () => {
      const data = await api.graph({
        entries: {[entryId]: {archive: {processing_logs: '*'}}},
      })
      return (data?.entries?.[entryId] as EntryResponse)?.archive
        ?.processing_logs as ProcessingLog[]
    },
  })
}

export function getWorkflowOptions(api: Api, entryId: string) {
  const workflowLayout = {type: 'workflow'} as Workflow
  addRequest(workflowLayout)
  const request = {...workflowLayout.request, metadata: '*'}

  return {
    queryKey: ['workflow', entryId],
    staleTime: shortStaleTime,
    queryFn: () =>
      api.graph({
        entries: {
          [entryId]: {
            archive: request,
          },
        },
      }),
    select: (data: GraphResponse) =>
      (data?.entries?.[entryId] as EntryResponse)?.archive,
  }
}

type EntryReferencesKey =
  | ReturnType<typeof queryKeys.entryReferences.disabled>
  | ReturnType<typeof queryKeys.entryReferences.referencing>
  | ReturnType<typeof queryKeys.entryReferences.sampleHistory>
  | ReturnType<typeof queryKeys.entryReferences.referencedBy>

export function getEntryReferencesOptions(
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
  const referencingTargetEntryIds = targetEntryIds ?? []

  const select = (data: EntryReferencesQueryResponse) => data.data || []

  // The descriptor is built into a single `queryOptions` call (rather than an
  // early return per branch) so the result is one consistent options type that
  // `useQuery`/`useSuspenseQuery`/`ensureQueryData` accept.
  let queryKey: EntryReferencesKey
  let staleTime: number
  let queryFn: () => Promise<EntryReferencesQueryResponse>

  if (!enabled) {
    queryKey = queryKeys.entryReferences.disabled(mode, entryId)
    staleTime = Infinity
    queryFn = () => Promise.resolve({data: []} as EntryReferencesQueryResponse)
  } else if (mode === 'referencing' && referencingTargetEntryIds.length === 0) {
    queryKey = queryKeys.entryReferences.referencing(
      entryId,
      referencingTargetEntryIds,
    )
    staleTime = Infinity
    queryFn = () => Promise.resolve({data: []} as EntryReferencesQueryResponse)
  } else {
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
      include: [
        'entry_id',
        'entry_name',
        'entry_type',
        'mainfile',
        'upload_id',
      ],
    }

    const pagination = {
      order_by: 'upload_create_time',
      order: 'desc' as const,
      page_size: 100,
    }

    queryKey =
      mode === 'referencing'
        ? queryKeys.entryReferences.referencing(
            entryId,
            referencingTargetEntryIds,
          )
        : mode === 'sample-history'
          ? queryKeys.entryReferences.sampleHistory(entryId)
          : queryKeys.entryReferences.referencedBy(entryId)
    staleTime = shortStaleTime
    queryFn = () =>
      api.query(
        {
          owner: 'visible',
          query: filterQuery,
          required: required,
          pagination: pagination,
        },
        {returnRequest: false},
      ) as Promise<EntryReferencesQueryResponse>
  }

  return queryOptions({queryKey, staleTime, queryFn, select})
}

export function getGroupsOptions(api: Api, search: GroupsQuery) {
  return queryOptions({
    queryKey: queryKeys.groups.list(search),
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
  })
}

export function getGroupsByIdsOptions(api: Api, groupIds: string[]) {
  return queryOptions({
    queryKey: queryKeys.groups.byIds(groupIds),
    staleTime: shortStaleTime,
    enabled: groupIds.length > 0,
    queryFn: async () => {
      const query = groupIds
        .map((id) => `group_id=${encodeURIComponent(id)}`)
        .join('&')
      const response = await api.groups(`groups?${query}`)
      return response.data as RestUserGroup[]
    },
  })
}

export function getActionSchemasOptions(api: Api) {
  return queryOptions({
    queryKey: queryKeys.actionSchemas,
    staleTime: longStaleTime,
    queryFn: () => api.get('actions/schemas') as Promise<Array<ActionSchema>>,
    select: (data: ActionSchema[]): ActionSchema[] =>
      data.map((action) => ({
        ...action,
        uiSchema: extractUiSchema(action.json_schema),
      })),
  })
}

export function getActionInstanceOptions(api: Api, instanceId: string) {
  return queryOptions({
    queryKey: queryKeys.actionInstance(instanceId),
    staleTime: shortStaleTime,
    queryFn: () => api.get(`actions/${instanceId}`) as Promise<ActionResponse>,
  })
}

/**
 * Infinite query for the cursor-paginated action response list.
 *
 * Pages are accumulated so the table can display all already-fetched rows
 * without re-fetching them on page-back navigation.
 */
export function getActionsOptions(
  api: Api,
  options?: {page_size?: number; upload_id?: string},
) {
  const pageSize = options?.page_size ?? ACTIONS_DEFAULT_PAGE_SIZE
  const uploadId = options?.upload_id

  return infiniteQueryOptions({
    queryKey: queryKeys.actions.list({
      page_size: pageSize,
      upload_id: uploadId ?? null,
    }),
    queryFn: ({pageParam}: {pageParam: string | undefined}) => {
      return api.get('actions', {
        params: {
          page_size: String(pageSize),
          cursor: pageParam,
          upload_id: uploadId,
        },
      }) as Promise<ActionPage>
    },
    getNextPageParam: (lastPage: ActionPage) =>
      lastPage.next_cursor ?? undefined,
    initialPageParam: undefined as string | undefined,
  })
}

export function getActionLogsOptions(api: Api, instanceId: string) {
  const fallbackLogs = 'Waiting for logs to initialize...'
  return queryOptions({
    queryKey: queryKeys.actionInstanceLogs(instanceId),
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
  })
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

export function getActionEventStreamAvailabilityOptions(
  api: Api,
  instanceId: string,
) {
  return queryOptions({
    queryKey: queryKeys.actionEventStreamAvailability(instanceId),
    staleTime: 60 * 1000,
    queryFn: () => checkActionEventStreamAvailability(api, instanceId),
  })
}

export function getUserOptions(api: Api, userId: string) {
  return queryOptions({
    queryKey: queryKeys.user(userId),
    staleTime: shortStaleTime,
    queryFn: () => {
      return api.graph({
        users: {
          [userId]: '*',
        },
      })
    },
    select: (data: GraphResponse) => data?.users?.[userId] as UserResponse,
  })
}

export function getPersonalAccessTokensOptions(
  api: Api,
  search: PersonalAccessTokensSearch = {},
) {
  return queryOptions({
    queryKey: queryKeys.personalAccessTokens.list(search),
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
    queryFn: () =>
      api.get<PersonalAccessTokenListResponse>(
        `auth/pats?${buildPersonalAccessTokensQueryString(search)}`,
      ),
  })
}

export function getGroupOptions(api: Api, groupId: string) {
  return queryOptions({
    queryKey: queryKeys.group(groupId),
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
  })
}

export function getInfoOptions(api: Api) {
  return queryOptions({
    queryKey: queryKeys.info,
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: () => api.get('info') as Promise<InfoModel>,
  })
}

export function getNorthToolsOptions(api: Api) {
  return queryOptions({
    queryKey: queryKeys.northTools,
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    // NOTE: the legacy `north/` url must have a trailing slash to avoid a
    // redirection which causes HTTP/HTTPS mixed content issues. The new hub API
    // (see nomad-FAIR!2881) instead exposes `north/tools` returning a bare array
    // (no `data` wrapper), which we normalize so `select` stays unchanged.
    queryFn: () =>
      enableNewHubApi
        ? (api.get('north/tools') as Promise<Tool[]>).then((data) => ({data}))
        : (api.get('north/') as Promise<{data: Tool[]}>),
    select: (data: {data: Tool[]}) =>
      data.data.reduce(
        (acc, tool) => {
          acc[tool.name] = tool
          return acc
        },
        {} as Record<string, Tool>,
      ),
  })
}

export function getAppsOptions(api: Api) {
  return queryOptions({
    queryKey: queryKeys.apps,
    staleTime: longStaleTime,
    queryFn: () => api.get('apps/entry-points'),
    select: (data: unknown) =>
      Object.fromEntries(
        (data as {data: AppModel[]}).data.map((app) => [app.id, app]),
      ),
  })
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

export function getAppOptions(api: Api, appPath?: string) {
  return queryOptions({
    queryKey: queryKeys.app(appPath),
    staleTime: longStaleTime,
    queryFn: () => api.get<AppApiModel>(`apps/entry-points/${appPath}`),
    select: appResponseSelectFn,
  })
}

export function getSearchEntriesOptions(api: Api, search: RequestBody) {
  return queryOptions({
    queryKey: queryKeys.searchEntries(search),
    staleTime: shortStaleTime,
    queryFn: () => api.query(search, {returnRequest: true}),
  })
}

export function getSearchQuantityDefinitionOptions(api: Api, name: string) {
  return queryOptions({
    queryKey: queryKeys.searchQuantityDefinition(name),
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
  })
}

export function getDefaultAppOptions(api: Api, projectIds: string[]) {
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
        search_quantity: 'entry_name',
        selected: true,
        align: 'left',
      },
      {
        search_quantity: 'entry_type',
        selected: true,
        align: 'left',
      },
      {
        search_quantity: 'mainfile',
        selected: true,
        align: 'left',
      },
      {
        search_quantity: 'entry_create_time',
        selected: true,
        align: 'left',
      },
      {
        search_quantity: 'entry_id',
        selected: false,
        align: 'left',
      },
      {
        search_quantity: 'authors',
        selected: false,
        align: 'left',
      },
      {
        search_quantity: 'upload_name',
        selected: false,
        align: 'left',
      },
      {
        search_quantity: 'comment',
        selected: false,
        align: 'left',
      },
      {
        search_quantity: 'references',
        selected: false,
        align: 'left',
      },
      {
        search_quantity: 'datasets',
        selected: false,
        align: 'left',
      },
      {
        search_quantity: 'published',
        selected: false,
        align: 'left',
      },
    ],
    filters_locked: {
      upload_id: projectIds,
    },
    required: {
      include: [
        'entry_id',
        'entry_name',
        'entry_type',
        'mainfile',
        'entry_create_time',
        'authors',
        'upload_id',
        'upload_name',
        'comment',
        'references',
        'datasets',
        'published',
        'with_embargo',
        'main_author.*',
        'writers.*',
        'writer_groups',
        'viewers.*',
        'viewer_groups',
      ],
    },
  }

  return queryOptions({
    queryKey: queryKeys.defaultApp(projectIds),
    staleTime: longStaleTime,
    queryFn: () =>
      api.post('apps/validate', defaultApp as unknown as RequestBody),
    select: (data) => {
      const selected = appResponseSelectFn(data)
      return {
        ...selected,
        app: {
          ...selected.app,
          required: selected.app.required || defaultApp.required,
        },
      }
    },
  })
}

export function getDatasetOptionsById(api: Api, datasetId: string) {
  return queryOptions({
    queryKey: queryKeys.dataset.byId(datasetId),
    staleTime: shortStaleTime,
    queryFn: () => {
      return api.get<RestDatasetsResponse>('/datasets/', {
        params: {dataset_id: datasetId},
      })
    },
    select: (data) => data?.data[0],
  })
}

export function getDatasetOptionsByDoi(api: Api, datasetDoi: string) {
  return queryOptions({
    queryKey: queryKeys.dataset.byDoi(datasetDoi),
    staleTime: shortStaleTime,
    queryFn: () => {
      return api.get<RestDatasetsResponse>('/datasets/', {
        params: {doi: datasetDoi},
      })
    },
  })
}

export type ReferenceUploadOption = {
  label: string
  uploadId: string
}

export function getReferenceCreateUploadsOptions(
  api: Api,
  currentProjectId?: string,
) {
  return queryOptions({
    // The current project id affects the rendered labels, so it must be part
    // of the cache key to avoid reusing stale "This upload" annotations.
    queryKey: queryKeys.referenceCreateUploads(currentProjectId ?? null),
    staleTime: 30 * 1000,
    queryFn: async (): Promise<ReferenceUploadOption[]> => {
      const response = await api.get<
        ProjectResponse[] | {data?: ProjectResponse[]}
      >('uploads?is_published=false&page_size=10000')
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : []
      return data.map((upload) => ({
        uploadId: upload.upload_id as string,
        label:
          upload.upload_id === currentProjectId
            ? `${upload.upload_name || upload.upload_id} (This upload)`
            : (upload.upload_name as string) || (upload.upload_id as string),
      }))
    },
  })
}

function getSchemaAnnotation(section: Section) {
  return section.m_annotations?.schema?.[0] as JSONObject | undefined
}

function getSchemaLabel(section: Section) {
  const schemaAnnotation = getSchemaAnnotation(section)
  return section.label || (schemaAnnotation?.label as string) || section.name
}

function getSchemaDescription(section: Section) {
  const schemaAnnotation = getSchemaAnnotation(section)
  return (
    (schemaAnnotation?.description as string | undefined) ||
    (section.m_raw.description as string | undefined) ||
    ''
  )
}

function getSchemaTemplate(section: Section) {
  return section.m_annotations?.template?.[0] as JSONObject | undefined
}

export function getUploadedEntrySchemasOptions(
  api: Api,
  owner: 'user' | 'visible' = 'user',
  search = '',
  enabled = true,
  uploadId?: string,
) {
  return queryOptions({
    queryKey: queryKeys.entrySchemas.uploaded(owner, search, uploadId),
    enabled,
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<{schemas: EntrySchema[]; total: number}> => {
      const baseQuery: {
        'section_defs.definition_qualified_name': string[]
        processed: boolean
        upload_id?: string
      } = {
        'section_defs.definition_qualified_name': [
          'nomad.metainfo.metainfo.Definition',
        ],
        processed: true,
        ...(uploadId ? {upload_id: uploadId} : {}),
      }

      const queryParams: typeof baseQuery & {
        or?: Array<Record<string, string[]>>
      } = {...baseQuery}

      if (search.trim()) {
        const suggestionResults = (await api.suggestions(
          [
            {name: 'entry_name', size: 100},
            {name: 'mainfile', size: 100},
          ],
          search.trim(),
          baseQuery,
          owner,
        )) as Record<string, Array<{value: string}>> | undefined
        const entryNameSuggestions =
          suggestionResults?.entry_name?.map((s) => s.value) || []
        const mainfileSuggestions =
          suggestionResults?.mainfile?.map((s) => s.value) || []

        if (entryNameSuggestions.length > 0 || mainfileSuggestions.length > 0) {
          queryParams.or = [
            ...(entryNameSuggestions.length > 0
              ? [{'entry_name:any': entryNameSuggestions}]
              : []),
            ...(mainfileSuggestions.length > 0
              ? [{'mainfile:any': mainfileSuggestions}]
              : []),
          ]
        } else {
          return {schemas: [], total: 0}
        }
      }

      const results = (await api.post('entries/query', {
        owner,
        query: queryParams,
        required: {
          include: [
            'entry_id',
            'upload_id',
            'mainfile',
            'entry_name',
            'parser_name',
          ],
        },
        pagination: {
          page_size: 500,
        },
      })) as
        | {
            data: Array<{
              entry_id?: string
              upload_id?: string
              mainfile?: string
              entry_name?: string
              parser_name?: string
            }>
            pagination?: {
              total: number
            }
          }
        | undefined

      const entries = results?.data || []
      const total = results?.pagination?.total || 0

      const potentialEntries = entries.filter(isPotentialSchemaPackageEntry)
      const entryIds = potentialEntries.map((entry) => entry.entry_id!)
      const schemaPackagesMap = await fetchSchemaPackagesBatch(api, entryIds)

      const schemas = Object.values(schemaPackagesMap).flatMap(
        (schemaPackage) => {
          const metainfo = createMetainfoForResponse(
            {},
            {
              additionalData: [schemaPackage.graphScope],
              includeCachedScopes: false,
            },
          )

          return getEntrySchemaSections(metainfo).map((section) => ({
            id: section.m_def,
            name: getSchemaLabel(section),
            description: getSchemaDescription(section),
            isBuiltin: false,
            source: 'uploaded' as const,
            sourceLabel:
              schemaPackage.entryName ||
              schemaPackage.packageName ||
              schemaPackage.mainfile ||
              'Uploaded schema',
            section,
            m_def: getUploadedCreateDefinition(schemaPackage, section),
            m_def_id: getSectionDefinitionId(section),
            template: getSchemaTemplate(section),
          }))
        },
      )

      return {schemas, total}
    },
  })
}
