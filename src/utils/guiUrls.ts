import {AnyRouter} from '@tanstack/react-router'

/**
 * Derives the base URLs for v1 (Classic GUI) and v2 (New GUI) dynamically
 * from the TanStack Router basepath, respecting any prefix mounting paths.
 */
export function getGuiUrls(router: AnyRouter) {
  const basepath = router.options.basepath || ''
  const v2Base = basepath.replace(/\/+$/, '')

  let v1Base = '/gui/'
  if (v2Base.endsWith('/v2')) {
    v1Base = `${v2Base.slice(0, -3)}/`
  } else if (v2Base) {
    // A deployment can mount v2 at its public base, e.g. `/develop`, rather
    // than below `/gui/v2`. The classic GUI remains at its normal API-base
    // mount point below that public base.
    v1Base = `${v2Base}/gui/`
  }

  return {
    v2Base: v2Base ? `${v2Base}/` : '/',
    v1Base,
  }
}

export type GuiDestination =
  | 'home'
  | 'entries'
  | 'entry'
  | 'project-entry'
  | 'app'
  | 'projects'
  | 'project'
  | 'project-files'
  | 'dataset'
  | 'dataset-entry'
  | 'dataset-doi'
  | 'north-tools'
  | 'apis'
  | 'dashboard-tools'
  | 'dashboard'

export type GuiDestinationSearch = {
  destination?: GuiDestination
  entryId?: string
  entryPath?: string
  appId?: string
  projectId?: string
  filePath?: string
  datasetId?: string
  doi?: string
  dashboardId?: string
}

const destinations = new Set<GuiDestination>([
  'home',
  'entries',
  'entry',
  'project-entry',
  'app',
  'projects',
  'project',
  'project-files',
  'dataset',
  'dataset-entry',
  'dataset-doi',
  'north-tools',
  'apis',
  'dashboard-tools',
  'dashboard',
])

const getString = (value: unknown) =>
  typeof value === 'string' && value.length > 0 ? value : undefined

/**
 * Restricts selector parameters to a small set of symbolic destinations. This
 * intentionally never accepts a URL, so the selector cannot become an open
 * redirect endpoint.
 */
export function parseGuiDestinationSearch(
  search: Record<string, unknown>,
): GuiDestinationSearch {
  const destination = getString(search.destination)
  return {
    destination: destinations.has(destination as GuiDestination)
      ? (destination as GuiDestination)
      : 'home',
    entryId: getString(search.entryId),
    entryPath: getString(search.entryPath),
    appId: getString(search.appId),
    projectId: getString(search.projectId),
    filePath: getString(search.filePath),
    datasetId: getString(search.datasetId),
    doi: getString(search.doi),
    dashboardId: getString(search.dashboardId),
  }
}

export function joinGuiPath(base: string, path = '') {
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`
}

export function getGuiUrl(router: AnyRouter, path = '') {
  return joinGuiPath(getGuiUrls(router).v2Base, path)
}

// Internal marker used while decoding selector fragments. It represents a
// percent-encoded slash inside one path segment and must not become a route
// separator when the target URL is rebuilt.
const encodedSlashMarker = '\uE000'

const encodePathSegment = (value: string) => {
  // `encodeURIComponent` leaves dots untouched. Prevent special dot segments
  // from being normalized as path traversal by browsers or proxies.
  if (value === '.') return '%2E'
  if (value === '..') return '%2E%2E'
  return value.split(encodedSlashMarker).map(encodeURIComponent).join('%2F')
}

// Dataset DOI routes intentionally use a splat, so preserve `/` separators
// while making each part safe to interpolate into a URL path.
const encodeDoi = (doi: string) =>
  doi.split('/').map(encodePathSegment).join('/')

const encodeFilePath = (filePath: string) =>
  filePath.split('/').map(encodePathSegment).join('/')

const encodeEntryPath = (entryPath: string) =>
  encodeFilePath(entryPath.replace(/^\/+/, ''))

const normalizeLegacyArchiveIndices = (archivePath: string) =>
  archivePath.replace(/(^|\/)([^/]+):(-?\d+)(?=\/|$)/g, '$1$2/$3')

export function parseGuiHandoffHash(
  hash: string,
  name: 'entry-path' | 'file-path',
) {
  const prefix = `#nomad-${name}=`
  if (!hash.startsWith(prefix)) return undefined

  const value = hash.slice(prefix.length)
  return value
    .split('/')
    .map((segment) => {
      try {
        return decodeURIComponent(segment).replaceAll('/', encodedSlashMarker)
      } catch {
        return segment
      }
    })
    .join('/')
}

const getV2EntrySuffix = (entryPath?: string) => {
  if (!entryPath) return ''

  const normalizedPath = entryPath.replace(/^\/+/, '')

  if (/^data(?:\/|$)/.test(normalizedPath)) {
    // `/data` is the archive tab in the legacy GUI, not necessarily the
    // archive's `data` section. Preserve any following `data` segment.
    const archivePath = normalizeLegacyArchiveIndices(
      normalizedPath.slice('data'.length).replace(/^\/+/, ''),
    )
    return archivePath ? `/archive/${encodeEntryPath(archivePath)}` : '/archive'
  }
  if (normalizedPath === 'logs') {
    return '/logs'
  }
  return ''
}

/** Resolves selector destinations without allowing arbitrary redirect URLs. */
export function resolveGuiDestination(
  router: AnyRouter,
  search: GuiDestinationSearch,
) {
  const {v1Base, v2Base} = getGuiUrls(router)
  const destination = search.destination ?? 'home'
  const v2Path = (path = '') => joinGuiPath(v2Base, path)
  const v1Path = (path = '') => joinGuiPath(v1Base, path)

  switch (destination) {
    case 'entries':
      return {v1Url: v1Path('search/entries'), v2Url: v2Path('apps/entries')}
    case 'entry':
      if (search.entryId) {
        const appId = search.appId ?? 'entries'
        // The proxy omits appId for the generic entry route, but explicitly
        // passes appId=entries for /gui/search/entries/... . Preserve that
        // distinction when reconstructing the v1 URL.
        const isGenericEntry = !search.appId
        const entryPath = search.entryPath
          ? `/${encodeEntryPath(search.entryPath)}`
          : ''
        return {
          v1Url: isGenericEntry
            ? v1Path(
                `entry/id/${encodePathSegment(search.entryId)}${entryPath}`,
              )
            : v1Path(
                `search/${encodePathSegment(appId)}/entry/id/${encodePathSegment(search.entryId)}${entryPath}`,
              ),
          v2Url: v2Path(
            `apps/${encodePathSegment(appId)}/${encodePathSegment(search.entryId)}${getV2EntrySuffix(search.entryPath)}`,
          ),
        }
      }
      break
    case 'project-entry':
      if (search.projectId && search.entryId) {
        const entryPath = search.entryPath
          ? `/${encodeEntryPath(search.entryPath)}`
          : ''
        return {
          v1Url: v1Path(
            `user/uploads/upload/id/${encodePathSegment(search.projectId)}/entry/id/${encodePathSegment(search.entryId)}${entryPath}`,
          ),
          v2Url: v2Path(
            `projects/${encodePathSegment(search.projectId)}/entries/${encodePathSegment(search.entryId)}${getV2EntrySuffix(search.entryPath)}`,
          ),
        }
      }
      break
    case 'app':
      if (search.appId) {
        return {
          v1Url: v1Path(`search/${encodePathSegment(search.appId)}`),
          v2Url: v2Path(`apps/${encodePathSegment(search.appId)}`),
        }
      }
      break
    case 'projects':
      return {v1Url: v1Path('user/uploads'), v2Url: v2Path('projects')}
    case 'project':
      if (search.projectId) {
        return {
          v1Url: v1Path(
            `user/uploads/upload/id/${encodePathSegment(search.projectId)}`,
          ),
          v2Url: v2Path(`projects/${encodePathSegment(search.projectId)}`),
        }
      }
      break
    case 'project-files':
      if (search.projectId) {
        const filePath = search.filePath
          ? `/files/${encodeFilePath(search.filePath)}`
          : '/files'
        return {
          v1Url: v1Path(
            `user/uploads/upload/id/${encodePathSegment(search.projectId)}${filePath}`,
          ),
          v2Url: v2Path(
            `projects/${encodePathSegment(search.projectId)}${filePath}`,
          ),
        }
      }
      break
    case 'dataset':
      if (search.datasetId) {
        return {
          v1Url: v1Path(`dataset/id/${encodePathSegment(search.datasetId)}`),
          v2Url: v2Path(`datasets/${encodePathSegment(search.datasetId)}`),
        }
      }
      break
    case 'dataset-entry':
      if (search.datasetId && search.entryId) {
        const entryPath = search.entryPath
          ? `/${encodeEntryPath(search.entryPath)}`
          : ''
        return {
          v1Url: v1Path(
            `dataset/id/${encodePathSegment(search.datasetId)}/entry/id/${encodePathSegment(search.entryId)}${entryPath}`,
          ),
          v2Url: v2Path(
            `datasets/${encodePathSegment(search.datasetId)}/${encodePathSegment(search.entryId)}${getV2EntrySuffix(search.entryPath)}`,
          ),
        }
      }
      break
    case 'dataset-doi':
      if (search.doi) {
        return {
          v1Url: v1Path(`dataset/doi/${encodeDoi(search.doi)}`),
          v2Url: v2Path(`datasets/doi/${encodeDoi(search.doi)}`),
        }
      }
      break
    case 'north-tools':
      return {v1Url: v1Path('analyze/north'), v2Url: v2Path('north-tools')}
    case 'apis':
      return {v1Url: v1Path('analyze/apis'), v2Url: v2Path('apis')}
    case 'dashboard-tools':
      return {v1Url: v1Path(), v2Url: v2Path('dashboard-tools')}
    case 'dashboard':
      if (search.dashboardId) {
        return {
          v1Url: v1Path(),
          v2Url: v2Path(
            `dashboard-tools/${encodePathSegment(search.dashboardId)}`,
          ),
        }
      }
      break
  }

  return {v1Url: v1Base, v2Url: v2Base}
}
