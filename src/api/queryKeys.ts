import type {ProjectsSearch} from '../routes/projects'
import type {ProjectFilesSearch} from '../routes/projects/$projectId/files/$'
import type {RequestBody} from './ApiContext'
import type {GroupsQuery, PersonalAccessTokensSearch} from './queries'

/**
 * Centralized registry of TanStack Query keys.
 *
 * This is the single source of truth for every query key used in the app, so
 * that the query definitions in `queries.ts` and the cache operations in
 * `mutations.ts` (and inline `invalidateQueries`/`refetchQueries` calls) cannot
 * drift apart.
 *
 * Conventions:
 * - Functions return `as const` tuples so the resulting key types are precise.
 * - Resources that are invalidated by prefix (TanStack matches keys by array
 *   prefix) expose both a prefix accessor (e.g. `project.detail(id)`) and the
 *   more specific full-key accessors that build on it.
 */
export const queryKeys = {
  // entries
  entry: (entryId: string) => ['entry', entryId] as const,
  entryNmrOverview: (entryId: string) =>
    ['entry', entryId, 'nmr-overview'] as const,
  entryServerLayout: (entryId: string) =>
    ['entry', entryId, 'server-layout'] as const,
  entryLogs: (entryId: string) => ['logs', entryId] as const,
  workflow: (entryId: string) => ['workflow', entryId] as const,
  entryReferences: {
    disabled: (mode: string, entryId: string) =>
      ['entry-references', mode, entryId, 'disabled'] as const,
    referencing: (entryId: string, targetEntryIds: string[]) =>
      ['entry-references-referencing', entryId, targetEntryIds] as const,
    sampleHistory: (entryId: string) =>
      ['entry-references-sample-history', entryId] as const,
    referencedBy: (entryId: string) =>
      ['entry-references-referenced-by', entryId] as const,
  },

  // projects — note the list root ('projects') and detail root ('project')
  // intentionally differ, mirroring the existing key shapes.
  projects: {
    all: ['projects'] as const,
    list: (search: ProjectsSearch) => ['projects', search] as const,
    unpublishedCount: ['projects', 'unpublished-count'] as const,
  },
  project: {
    detail: (projectId: string) => ['project', projectId] as const,
    entryTypeCount: (projectId: string) =>
      ['project', projectId, 'entry-type-count'] as const,
    readme: (projectId: string) => ['project', projectId, 'readme'] as const,
    files: (projectId: string) => ['project', projectId, 'files'] as const,
    filesPath: (projectId: string, path: string) =>
      ['project', projectId, 'files', path] as const,
    file: (
      projectId: string,
      path: string,
      search: ProjectFilesSearch,
      mode: 'full-tree' | 'only-current-path',
    ) => ['project', projectId, 'files', path, search, mode] as const,
  },

  // archive
  archive: {
    entry: (entryId: string) => ['archive', entryId] as const,
    detail: (entryId: string, path?: string) =>
      ['archive', entryId, path] as const,
    structure: (sourceEntryId: string, atomsRef: string) =>
      ['archive', sourceEntryId, 'structure', atomsRef] as const,
    treeStructure: (entryId: string, nodeId: string, page: number) =>
      ['archive', entryId, 'tree-structure', nodeId, page] as const,
  },

  // groups
  groups: {
    all: ['groups'] as const,
    list: (search: GroupsQuery) => ['groups', search] as const,
    byIds: (groupIds: string[]) => ['groups', 'by-ids', groupIds] as const,
  },
  group: (groupId: string) => ['group', groupId] as const,

  // actions
  actionSchemas: ['action-schema'] as const,
  actions: {
    all: ['action-response'] as const,
    list: (options: {page_size: number; upload_id: string | null}) =>
      ['action-response', options] as const,
  },
  actionInstance: (instanceId: string) =>
    ['action-instance', instanceId] as const,
  actionInstanceLogs: (instanceId: string) =>
    ['action-instance-logs', instanceId] as const,
  actionEventStreamAvailability: (instanceId: string) =>
    ['action-event-stream-availability', instanceId] as const,

  // ownership transfers — the `transfers` prefix is invalidated by prefix, so
  // it exposes both the prefix accessor and the params-specific full key.
  ownership: {
    all: ['ownership'] as const,
    transferStateByResource: (
      resourceType: 'upload' | 'group',
      resourceId: string,
    ) => ['ownership', 'transfer-state', resourceType, resourceId] as const,
    transferStateByResourceDirection: (
      resourceType: 'upload' | 'group',
      resourceId: string,
      direction: 'incoming' | 'outgoing',
    ) =>
      [
        'ownership',
        'transfer-state',
        resourceType,
        resourceId,
        direction,
      ] as const,
  },

  // users / tokens
  user: (userId: string) => ['users', userId] as const,
  personalAccessTokens: {
    all: ['personal-access-tokens'] as const,
    list: (search: PersonalAccessTokensSearch) =>
      ['personal-access-tokens', search] as const,
  },
  entrySchemas: {
    all: ['entry-schemas', 'uploaded'] as const,
    uploaded: (
      owner?: string,
      search?: string,
      uploadId?: string,
      currentUploadId?: string,
    ) =>
      [
        'entry-schemas',
        'uploaded',
        owner || 'user',
        search || '',
        uploadId || '',
        currentUploadId || '',
      ] as const,
  },
  schemaPackage: {
    all: ['schema-package'] as const,
    detail: (entryId: string) => ['schema-package', entryId] as const,
  },

  // singletons / misc
  info: ['info'] as const,
  apps: ['apps'] as const,
  app: (appPath?: string) => ['app', appPath] as const,
  validatedApp: (app: unknown) => ['app', 'validate', app] as const,
  defaultApp: (projectIds: string[], filtersLocked?: unknown) =>
    ['app', 'default', projectIds, filtersLocked] as const,
  northTools: ['north-tools'] as const,

  // search
  searchEntriesAll: ['search-entries'] as const,
  searchEntries: (search: RequestBody) => ['search-entries', search] as const,
  searchQuantityDefinition: (name: string) =>
    ['search-quantity-definition', name] as const,

  // references
  referenceCreateUploads: (projectId: string | null) =>
    ['reference-create-uploads', projectId] as const,
  referenceSelectSections: (
    entryId: string | null,
    baseQualifiedName: string | null,
    sectionDefinition: string | null,
  ) =>
    [
      'reference-select-sections',
      entryId,
      baseQualifiedName,
      sectionDefinition,
    ] as const,

  // datasets
  dataset: {
    byId: (datasetId: string) => ['dataset', 'id', datasetId],
    byDoi: (datasetDoi: string) => ['dataset', 'doi', datasetDoi],
  },
} as const
