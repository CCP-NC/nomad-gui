import {IconButton} from '@mui/material'
import {ReactNode} from 'react'

import {parseSectionPath} from '../archive/utils'
import {HomeIcon} from '../misc/icons'
import {Logo} from '../theme/Theme'
import ProjectBreadcrumbLabel from './ProjectBreadcrumbLabel'

export type BreadcrumbItem = {
  path: string
  label: ReactNode
}

export type BreadcrumbFn = (params: {
  /** Whether the home crumb should stand in for the app logo, because
   *  `MainMenu` - which normally shows it - is hidden. See the note on
   *  `resolveBreadcrumbs`. */
  showLogo: boolean
  params: Record<string, string>
}) => BreadcrumbItem | BreadcrumbItem[] | null

/**
 * Registry of breadcrumb resolvers by path pattern.
 * Patterns use $param syntax for dynamic segments.
 */
export const breadcrumbRegistry: Record<string, BreadcrumbFn> = {}

export function registerBreadcrumb(pattern: string, fn: BreadcrumbFn) {
  breadcrumbRegistry[pattern] = fn
}

/**
 * Resolves breadcrumbs for a given path by walking up the logical hierarchy.
 * For example, /projects/abc/entries will resolve breadcrumbs for:
 * - /
 * - /projects
 * - /projects/abc
 * - /projects/abc/entries
 *
 * Special handling for archive paths: archive paths like /archive/run/0/calculation
 * use parseSectionPath to only create breadcrumbs for visitable paths (e.g., archive,
 * archive/run/0, archive/run/0/calculation) rather than each URL segment.
 *
 * `showLogo` is deliberately viewport-derived, unlike the crumb *count*, which
 * `Breadcrumbs` derives from the width its container actually has. It answers
 * "is the app logo already on screen?", which only `MainMenu`'s visibility
 * decides - and hiding that menu makes the breadcrumb container *wider*, so no
 * container-width threshold could stand in for it without inverting the swap.
 */
export function resolveBreadcrumbs(
  pathname: string,
  params: Record<string, string>,
  showLogo: boolean,
): BreadcrumbItem[] {
  const segments = pathname.split('/').filter(Boolean)
  const breadcrumbs: BreadcrumbItem[] = []

  // Always add home
  const homeFn = breadcrumbRegistry['/']
  if (homeFn) {
    const result = homeFn({showLogo, params})
    if (result) {
      breadcrumbs.push(...(Array.isArray(result) ? result : [result]))
    }
  }

  // Build up paths progressively
  let currentPath = ''
  let i = 0
  while (i < segments.length) {
    currentPath += '/' + segments[i]

    // Check if this is an archive segment - handle the rest with parseSectionPath
    if (segments[i] === 'archive' && i < segments.length - 1) {
      // Add the archive breadcrumb
      breadcrumbs.push({
        path: currentPath,
        label: 'archive',
      })

      // Parse the remaining path using parseSectionPath for proper section handling
      const archivePath = segments.slice(i + 1).join('/')
      const sectionParts = parseSectionPath(archivePath)

      for (const part of sectionParts) {
        breadcrumbs.push({
          path: `${currentPath}/${part.path}`,
          label: part.name,
        })
      }

      // We've processed all remaining segments
      break
    }

    // Schema browser splat: skip q markers in the crumb trail
    if (segments[i] === 'schemas' && i < segments.length - 1) {
      const schemasFn = breadcrumbRegistry['/schemas']
      if (schemasFn) {
        const result = schemasFn({showLogo, params})
        if (result) {
          breadcrumbs.push(...(Array.isArray(result) ? result : [result]))
        }
      } else {
        breadcrumbs.push({path: currentPath, label: 'schemas'})
      }

      let j = i + 1
      while (j < segments.length) {
        const segment = segments[j]
        if (segment === 'q' || segment === 'ss') {
          j += 1
          continue
        }
        // Reconstruct path including any skipped markers for correct hrefs
        const hrefSegments = segments.slice(0, j + 1)
        breadcrumbs.push({
          path: '/' + hrefSegments.join('/'),
          label: decodeURIComponent(segment),
        })
        j += 1
      }
      break
    }

    // Match registered patterns from the pathname so $param crumbs still
    // resolve when router params have not caught up yet (AppBar renders
    // during pending route loaders).
    const resolved = resolveRegistry(currentPath)

    if (resolved) {
      const result = resolved.fn({
        showLogo,
        params: {...params, ...resolved.pathParams},
      })
      if (result) {
        breadcrumbs.push(...(Array.isArray(result) ? result : [result]))
      }
    } else {
      // Default breadcrumb: use the segment as label
      breadcrumbs.push({
        path: currentPath,
        label: segments[i],
      })
    }

    i++
  }

  return breadcrumbs
}

function matchPattern(
  path: string,
  pattern: string,
): Record<string, string> | null {
  const pathParts = path.split('/').filter(Boolean)
  const patternParts = pattern.split('/').filter(Boolean)
  if (pathParts.length !== patternParts.length) {
    return null
  }
  const matched: Record<string, string> = {}
  for (let i = 0; i < patternParts.length; i++) {
    const part = patternParts[i]
    if (part.startsWith('$')) {
      matched[part.slice(1)] = pathParts[i]
    } else if (part !== pathParts[i]) {
      return null
    }
  }
  return matched
}

function resolveRegistry(path: string):
  | {
      fn: BreadcrumbFn
      pathParams: Record<string, string>
    }
  | undefined {
  const exact = breadcrumbRegistry[path]
  if (exact) {
    return {fn: exact, pathParams: {}}
  }
  for (const [pattern, fn] of Object.entries(breadcrumbRegistry)) {
    if (!pattern.includes('$')) {
      continue
    }
    const pathParams = matchPattern(path, pattern)
    if (pathParams) {
      return {fn, pathParams}
    }
  }
  return undefined
}

// Register breadcrumbs for logical hierarchy
registerBreadcrumb('/', ({showLogo}) => ({
  path: '/',
  label: (
    <IconButton size='small' color='primary'>
      {showLogo ? <Logo size={24} /> : <HomeIcon sx={{fontSize: '1em'}} />}
    </IconButton>
  ),
}))

registerBreadcrumb('/projects', () => ({
  path: '/projects',
  label: 'projects',
}))

registerBreadcrumb('/projects/$projectId', ({params}) => ({
  path: `/projects/${params.projectId}`,
  label: <ProjectBreadcrumbLabel projectId={params.projectId} />,
}))

registerBreadcrumb('/projects/$projectId/entries', ({params}) => ({
  path: `/projects/${params.projectId}/entries`,
  label: 'entries',
}))

registerBreadcrumb('/projects/$projectId/entries/$entryId', ({params}) => ({
  path: `/projects/${params.projectId}/entries/${params.entryId}`,
  label: params.entryId,
}))

registerBreadcrumb('/projects/$projectId/settings', ({params}) => ({
  path: `/projects/${params.projectId}/settings`,
  label: 'settings',
}))

registerBreadcrumb('/apps', () => ({
  path: '/apps',
  label: 'apps',
}))

registerBreadcrumb('/apps/$appPath', ({params}) => ({
  path: `/apps/${params.appPath}`,
  label: params.appPath,
}))

registerBreadcrumb('/apps/$appPath/$entryId', ({params}) => ({
  path: `/apps/${params.appPath}/${params.entryId}`,
  label: params.entryId,
}))

registerBreadcrumb('/groups', () => ({
  path: '/groups',
  label: 'groups',
}))

registerBreadcrumb('/groups/$groupId', ({params}) => ({
  path: `/groups/${params.groupId}`,
  label: params.groupId,
}))

registerBreadcrumb('/settings', () => ({
  path: '/settings',
  label: 'settings',
}))

registerBreadcrumb('/users/$userId', ({params}) => ({
  path: `/users/${params.userId}`,
  label: params.userId,
}))

registerBreadcrumb('/north', () => ({
  path: '/north',
  label: 'NORTH',
}))

registerBreadcrumb('/actions', () => ({
  path: '/actions',
  label: 'actions',
}))

registerBreadcrumb('/schemas', () => ({
  path: '/schemas',
  label: 'schemas',
}))
