import {IconButton} from '@mui/material'
import {ReactNode} from 'react'

import {HomeIcon} from '../misc/icons'
import {Logo} from '../theme/Theme'

export type BreadcrumbItem = {
  path: string
  label: ReactNode
}

export type BreadcrumbFn = (params: {
  isSmallScreen: boolean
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
 */
export function resolveBreadcrumbs(
  pathname: string,
  params: Record<string, string>,
  isSmallScreen: boolean,
): BreadcrumbItem[] {
  const segments = pathname.split('/').filter(Boolean)
  const breadcrumbs: BreadcrumbItem[] = []

  // Always add home
  const homeFn = breadcrumbRegistry['/']
  if (homeFn) {
    const result = homeFn({isSmallScreen, params})
    if (result) {
      breadcrumbs.push(...(Array.isArray(result) ? result : [result]))
    }
  }

  // Build up paths progressively
  let currentPath = ''
  for (let i = 0; i < segments.length; i++) {
    currentPath += '/' + segments[i]

    // Try to find a matching pattern
    const pattern = pathToPattern(currentPath, params)
    const fn = breadcrumbRegistry[pattern]

    if (fn) {
      const result = fn({isSmallScreen, params})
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
  }

  return breadcrumbs
}

/**
 * Converts a concrete path to a pattern by replacing param values with $paramName
 */
function pathToPattern(path: string, params: Record<string, string>): string {
  let pattern = path
  for (const [key, value] of Object.entries(params)) {
    if (value && pattern.includes(value)) {
      pattern = pattern.replace(value, `$${key}`)
    }
  }
  return pattern
}

// Register breadcrumbs for logical hierarchy
registerBreadcrumb('/', ({isSmallScreen}) => ({
  path: '/',
  label: (
    <IconButton size='small' color='primary'>
      {isSmallScreen ? <Logo size={30} /> : <HomeIcon sx={{fontSize: '1em'}} />}
    </IconButton>
  ),
}))

registerBreadcrumb('/projects', () => ({
  path: '/projects',
  label: 'projects',
}))

registerBreadcrumb('/projects/$projectId', ({params}) => ({
  path: `/projects/${params.projectId}`,
  label: params.projectId, // You could fetch project name here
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
