import {Api} from '../api/ApiContext'
import {EntryResponse, MSectionResponse} from '../models/graphResponseModels'
import {
  Section,
  cacheMetainfoScope,
  clearFetchedMetainfoCache,
  uncacheMetainfoScope,
} from './metainfo'
import {JSONObject} from './types'

const customSchemaDefinitionPattern =
  /^\/?uploads\/([^/]+)\/entries\/([^/]+)\/archive\/definitions(?:\/|$)/
const archiveMainfilePattern = /\.archive\.(json|ya?ml)$/i
const maxCachedSchemaPackages = 24

export type SchemaPackageOwner = {
  uploadId: string
  entryId: string
}

export type SchemaPackageInfo = SchemaPackageOwner & {
  cacheKey: string
  definitions: JSONObject
  graphScope: JSONObject
  mainfile?: string
  entryName?: string
  packageName?: string
}

type UploadEntryLike = {
  entry_id?: string
  mainfile?: string
  parser_name?: string
}

const schemaPackageCache = new Map<string, SchemaPackageInfo>()
const inflightSchemaPackageRequests = new Map<
  string,
  Promise<SchemaPackageInfo | undefined>
>()

function getSectionIdentifier(identifierOrSection: string | Section) {
  return typeof identifierOrSection === 'string'
    ? identifierOrSection
    : identifierOrSection.m_def
}

function encodePath(path: string) {
  return path.split('/').map(encodeURIComponent).join('/')
}

function getDefinitionPathInPackage(
  schemaPackage: SchemaPackageInfo,
  section: Section,
) {
  const definitionsPrefixes = [
    `uploads/${schemaPackage.uploadId}/entries/${schemaPackage.entryId}/archive/definitions`,
    `entries/${schemaPackage.entryId}/archive/definitions`,
  ]
  const normalizedSectionRef = section.m_def.replace(/^[#/]+/, '')
  const definitionsPrefix = definitionsPrefixes.find((prefix) =>
    normalizedSectionRef.startsWith(prefix),
  )

  return definitionsPrefix
    ? normalizedSectionRef.slice(definitionsPrefix.length).replace(/^\/?/, '/')
    : undefined
}

function touchSchemaPackage(schemaPackage: SchemaPackageInfo) {
  if (schemaPackageCache.has(schemaPackage.entryId)) {
    schemaPackageCache.delete(schemaPackage.entryId)
  }
  schemaPackageCache.set(schemaPackage.entryId, schemaPackage)

  while (schemaPackageCache.size > maxCachedSchemaPackages) {
    const oldestEntryId = schemaPackageCache.keys().next().value as
      string | undefined
    if (!oldestEntryId) {
      break
    }
    const removedPackage = schemaPackageCache.get(oldestEntryId)
    schemaPackageCache.delete(oldestEntryId)
    if (removedPackage) {
      uncacheMetainfoScope(removedPackage.cacheKey)
    }
  }
}

export function getSchemaPackageOwner(
  identifierOrSection: string | Section,
): SchemaPackageOwner | undefined {
  const identifier = getSectionIdentifier(identifierOrSection)
  if (!identifier) {
    return undefined
  }

  const match = identifier.match(customSchemaDefinitionPattern)
  if (!match) {
    return undefined
  }

  const [, uploadId, entryId] = match
  return {uploadId, entryId}
}

export function isCustomSchemaDefinition(
  identifierOrSection: string | Section,
) {
  return Boolean(getSchemaPackageOwner(identifierOrSection))
}

export function isPotentialSchemaPackageEntry(entry: UploadEntryLike) {
  return Boolean(
    entry.entry_id &&
    entry.mainfile &&
    archiveMainfilePattern.test(entry.mainfile) &&
    (!entry.parser_name || entry.parser_name === 'parsers/archive'),
  )
}

export function getUploadedCreateDefinition(
  schemaPackage: SchemaPackageInfo,
  section: Section,
  currentUploadId?: string,
) {
  const definitionPath = getDefinitionPathInPackage(schemaPackage, section)
  if (!definitionPath) {
    return section.m_def
  }

  const uploadReference =
    currentUploadId && currentUploadId !== schemaPackage.uploadId
      ? `../uploads/${encodeURIComponent(schemaPackage.uploadId)}`
      : '../upload'
  const archiveReference = schemaPackage.mainfile
    ? `${uploadReference}/raw/${encodePath(schemaPackage.mainfile)}`
    : `${uploadReference}/archive/${schemaPackage.entryId}`

  return `${archiveReference}#/definitions${definitionPath}`
}

export function getCachedSchemaPackages() {
  return [...schemaPackageCache.values()]
}

export function invalidateSchemaPackageForEntry(entryId: string) {
  const schemaPackage = schemaPackageCache.get(entryId)
  schemaPackageCache.delete(entryId)
  inflightSchemaPackageRequests.delete(entryId)
  if (schemaPackage) {
    uncacheMetainfoScope(schemaPackage.cacheKey)
  }
}

export function invalidateSchemaPackagesForUpload(uploadId: string) {
  for (const [entryId, schemaPackage] of schemaPackageCache.entries()) {
    if (schemaPackage.uploadId !== uploadId) {
      continue
    }
    schemaPackageCache.delete(entryId)
    inflightSchemaPackageRequests.delete(entryId)
    uncacheMetainfoScope(schemaPackage.cacheKey)
  }
}

export function clearCachedSchemaPackages() {
  for (const schemaPackage of schemaPackageCache.values()) {
    uncacheMetainfoScope(schemaPackage.cacheKey)
  }
  schemaPackageCache.clear()
  inflightSchemaPackageRequests.clear()
}

function buildSchemaPackageGraphScope(
  uploadId: string,
  entryId: string,
  definitions: JSONObject,
): JSONObject {
  return {
    entries: {
      [entryId]: {
        archive: {definitions},
      },
    },
    uploads: {
      [uploadId]: {
        entries: {
          [entryId]: {
            archive: {definitions},
          },
        },
      },
    },
  }
}

function getArchiveFromGraphResponse(
  response: unknown,
  entryId: string,
): MSectionResponse | undefined {
  return (response as {entries?: Record<string, EntryResponse>})?.entries?.[
    entryId
  ]?.archive as MSectionResponse | undefined
}

/**
 * Fetches the full uploaded schema package for one schema entry via graph, stores its
 * definition payload, and registers the package as an additional metainfo scope so later
 * archive responses can resolve references into that uploaded package.
 */
async function fetchSchemaPackageByEntryId(
  api: Api,
  entryId: string,
): Promise<SchemaPackageInfo | undefined> {
  const response = await api.graph(
    {
      entries: {
        [entryId]: {
          archive: {
            metadata: {
              upload_id: '*',
              entry_id: '*',
              entry_name: '*',
              mainfile: '*',
            },
            definitions: {
              m_request: {
                directive: 'plain',
                include_definition: 'both',
                m_def_format: 'short',
              },
              m_def: {
                m_request: {
                  directive: 'plain',
                  export_whole_package: true,
                },
              },
            },
          },
        },
      },
    },
    {noLoading: true},
  )

  const rawArchive = getArchiveFromGraphResponse(response.source, entryId)
  const rawDefinitions = rawArchive?.definitions as JSONObject | undefined
  const metadata = (rawArchive?.metadata as JSONObject | undefined) || {}
  const resolvedEntry = response.entries?.[entryId] as EntryResponse | undefined

  if (!rawDefinitions || !Array.isArray(rawDefinitions.section_definitions)) {
    return undefined
  }

  const uploadId =
    (metadata.upload_id as string | undefined) ||
    (resolvedEntry?.upload_id as string | undefined)
  if (!uploadId) {
    return undefined
  }

  const graphScope = buildSchemaPackageGraphScope(
    uploadId,
    entryId,
    rawDefinitions,
  )
  const schemaPackage = {
    cacheKey: `${uploadId}:${entryId}`,
    uploadId,
    entryId,
    definitions: rawDefinitions,
    graphScope,
    mainfile:
      (metadata.mainfile as string | undefined) ||
      (resolvedEntry?.mainfile as string | undefined),
    entryName: (metadata.entry_name as string | undefined) || undefined,
    packageName: (rawDefinitions.name as string | undefined) || undefined,
  } satisfies SchemaPackageInfo

  touchSchemaPackage(schemaPackage)
  cacheMetainfoScope(schemaPackage.cacheKey, schemaPackage.graphScope)

  return schemaPackage
}

/**
 * Batches the fetching of schema packages for multiple entry IDs in chunks of 50.
 */
export async function fetchSchemaPackagesBatch(
  api: Api,
  entryIds: string[],
): Promise<Record<string, SchemaPackageInfo>> {
  const results: Record<string, SchemaPackageInfo> = {}
  const missingEntryIds: string[] = []

  for (const entryId of entryIds) {
    const cached = schemaPackageCache.get(entryId)
    if (cached) {
      touchSchemaPackage(cached)
      results[entryId] = cached
    } else {
      missingEntryIds.push(entryId)
    }
  }

  if (missingEntryIds.length === 0) {
    return results
  }

  const batchSize = 50
  for (let i = 0; i < missingEntryIds.length; i += batchSize) {
    const batch = missingEntryIds.slice(i, i + batchSize)
    const graphQuery: Record<string, Record<string, unknown>> = {}
    for (const entryId of batch) {
      graphQuery[entryId] = {
        archive: {
          metadata: {
            upload_id: '*',
            entry_id: '*',
            entry_name: '*',
            mainfile: '*',
          },
          definitions: {
            m_request: {
              directive: 'plain',
              include_definition: 'both',
              m_def_format: 'short',
            },
            m_def: {
              m_request: {
                directive: 'plain',
                export_whole_package: true,
              },
            },
          },
        },
      }
    }

    try {
      const response = await api.graph({entries: graphQuery}, {noLoading: true})

      for (const entryId of batch) {
        const rawArchive = getArchiveFromGraphResponse(response.source, entryId)
        const rawDefinitions = rawArchive?.definitions as JSONObject | undefined
        const metadata = (rawArchive?.metadata as JSONObject | undefined) || {}
        const resolvedEntry = response.entries?.[entryId] as
          EntryResponse | undefined

        if (
          !rawDefinitions ||
          !Array.isArray(rawDefinitions.section_definitions)
        ) {
          continue
        }

        const uploadId =
          (metadata.upload_id as string | undefined) ||
          (resolvedEntry?.upload_id as string | undefined)
        if (!uploadId) {
          continue
        }

        const graphScope = buildSchemaPackageGraphScope(
          uploadId,
          entryId,
          rawDefinitions,
        )
        const schemaPackage = {
          cacheKey: `${uploadId}:${entryId}`,
          uploadId,
          entryId,
          definitions: rawDefinitions,
          graphScope,
          mainfile:
            (metadata.mainfile as string | undefined) ||
            (resolvedEntry?.mainfile as string | undefined),
          entryName: (metadata.entry_name as string | undefined) || undefined,
          packageName: (rawDefinitions.name as string | undefined) || undefined,
        } satisfies SchemaPackageInfo

        touchSchemaPackage(schemaPackage)
        cacheMetainfoScope(schemaPackage.cacheKey, schemaPackage.graphScope)
        results[entryId] = schemaPackage
      }
    } catch {
      // Ignore batch fetch failures; failed schemas will simply not be displayed
    }
  }

  return results
}

/**
 * Returns a cached schema package when available and coalesces concurrent fetches per
 * entry id so only one network request is in flight for each uploaded schema package.
 */
async function getOrFetchSchemaPackage(
  api: Api,
  entryId: string,
  forceRefresh = false,
): Promise<SchemaPackageInfo | undefined> {
  const existingRequest = inflightSchemaPackageRequests.get(entryId)
  if (existingRequest) {
    return existingRequest
  }

  const cachedSchemaPackage = schemaPackageCache.get(entryId)
  if (forceRefresh) {
    if (cachedSchemaPackage) {
      schemaPackageCache.delete(entryId)
    }
  }

  if (cachedSchemaPackage && !forceRefresh) {
    touchSchemaPackage(cachedSchemaPackage)
    return cachedSchemaPackage
  }

  const request = fetchSchemaPackageByEntryId(api, entryId)
    .then((freshSchemaPackage) => {
      if (!freshSchemaPackage && cachedSchemaPackage) {
        touchSchemaPackage(cachedSchemaPackage)
        return cachedSchemaPackage
      }
      if (
        freshSchemaPackage &&
        cachedSchemaPackage &&
        freshSchemaPackage.cacheKey !== cachedSchemaPackage.cacheKey
      ) {
        uncacheMetainfoScope(cachedSchemaPackage.cacheKey)
      }
      return freshSchemaPackage
    })
    .catch((error) => {
      if (cachedSchemaPackage) {
        touchSchemaPackage(cachedSchemaPackage)
      }
      throw error
    })
    .finally(() => {
      inflightSchemaPackageRequests.delete(entryId)
    })
  inflightSchemaPackageRequests.set(entryId, request)
  return request
}

export async function ensureSchemaPackage(
  api: Api,
  identifierOrSection: string | Section,
): Promise<SchemaPackageInfo | undefined> {
  const owner = getSchemaPackageOwner(identifierOrSection)
  if (!owner) {
    return undefined
  }

  return getOrFetchSchemaPackage(api, owner.entryId)
}

export function fetchSchemaPackageForEntry(
  api: Api,
  entryId: string,
  options?: {forceRefresh?: boolean},
): Promise<SchemaPackageInfo | undefined> {
  return getOrFetchSchemaPackage(api, entryId, options?.forceRefresh)
}

/**
 * Invalidates all client-side schema state affected by one upload. This clears both the
 * upload-scoped schema package cache and lazily fetched metainfo packages to avoid stale
 * definitions after uploads or reprocessing.
 */
export function invalidateSchemaRuntimeForUpload(uploadId: string) {
  invalidateSchemaPackagesForUpload(uploadId)
  clearFetchedMetainfoCache()
}
