import {useCallback, useEffect, useMemo, useState} from 'react'
import {useLocation} from 'wouter'
import {useDataForRoute} from '../../hooks/useData'
import {useRoute} from '../../hooks/useRoute'
import {JSONObject} from '../../utils/utils'
import NavMenuItem, {NavMenuItemProps} from '../page/NavMenuItem'

function TreeNavMenuItem<Response extends object = JSONObject>(
  props: TreeNavigationProps<Response>,
) {
  const {
    path = '',
    initialData,
    expandable,
    request,
    navMenuItemProps,
    depth = 0,
  } = props
  const isExpandable = expandable(initialData)
  const [, navigate] = useLocation()
  const {fullMatch, index, relativePath} = useRoute()
  const routePath = useMemo(
    () =>
      fullMatch
        .slice(index + 1)
        .map((match) => match.path)
        .join('/'),
    [fullMatch, index],
  )
  const inRoute = routePath.substring(0, path.length) === path
  const matchesRoute = path === routePath
  const [expanded, setExpanded] = useState<'toggle' | 'route' | 'none'>(
    inRoute ? 'route' : 'none',
  )

  useEffect(() => {
    if (inRoute) {
      setExpanded('route')
    }
  }, [setExpanded, inRoute])

  const fullRequest = useMemo(
    () => (path === '' ? request : {[path]: request}),
    [path],
  )
  const routeData = useDataForRoute({
    request: fullRequest,
    update: expanded === 'toggle',
  })
  const data = routeData
    ? (path.split('/').reduce((current: JSONObject, key: string) => {
        return current[key] as JSONObject
      }, routeData as JSONObject) as Response)
    : initialData

  const handleSelect = useCallback(() => {
    navigate(relativePath(path))
  }, [navigate, relativePath, setExpanded])

  const handleToggle = useCallback(() => {
    setExpanded((expanded) => (expanded === 'none' ? 'toggle' : 'none'))
  }, [setExpanded])

  const pathSegments = path.split('/')

  return (
    <NavMenuItem
      {...(navMenuItemProps?.(data) || {})}
      depth={depth}
      label={pathSegments[pathSegments.length - 1]}
      expandable={isExpandable}
      alignWithExpandIcons
      selected={matchesRoute}
      onSelect={handleSelect}
      onToggle={handleToggle}
      expanded={expanded !== 'none'}
    >
      {data && expandable(data) && (
        <TreeNavigation
          {...props}
          initialData={data}
          path={path}
          depth={depth + 1}
        />
      )}
    </NavMenuItem>
  )
}

export type TreeNavigationProps<Response> = {
  /**
   * The root node data, e.g. from useRouteData. The data will be updated
   * when the node is expanded and collapsed
   */
  initialData: Response
  /**
   * The path relative the route of the rendering component. The path
   * has to work for both the routing and API.
   */
  path?: string
  /**
   * How to deep to render the TreeNavigation. Default is 0.
   */
  depth?: number
  /**
   * The request object that is used to fetch children.
   */
  request: Response
  /**
   * Determines if a tree item is supposed to be expandable
   */
  expandable: (item: Response) => boolean
  /**
   * Provides additional NavMenuItemProps like label or icons that
   * are used to render the tree items.
   */
  navMenuItemProps?: (item: Response) => Partial<NavMenuItemProps>
  /**
   * Comparison function that is used to determine the order of children.
   * @param data - The data of the node with all the children
   * @param a - The key of the first child
   * @param b - The key of the second child
   */
  cmpItems?: (data: Response, a: string, b: string) => number
}

/**
 * Renders nested NavMenuItems to create a tree navigation based on the
 * given props.
 */
export function TreeNavigation<Response extends object = JSONObject>(
  props: TreeNavigationProps<Response>,
) {
  const {path, initialData, cmpItems} = props

  return (
    <>
      {Object.keys(initialData)
        .filter((key) => !key.startsWith('m_'))
        .toSorted((a, b) =>
          cmpItems ? cmpItems(initialData, a, b) : a.localeCompare(b),
        )
        .map((key) => {
          const childData = (initialData as JSONObject)[key] as Response
          const childPath = path ? `${path}/${key}` : key

          return (
            <TreeNavMenuItem
              key={childPath}
              {...props}
              path={childPath}
              initialData={childData}
            />
          )
        })}
    </>
  )
}
