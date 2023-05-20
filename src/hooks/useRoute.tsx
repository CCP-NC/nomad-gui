import React, {
  DependencyList,
  FunctionComponent,
  ReactNode,
  createContext,
  useContext,
} from 'react'
import {RouterOptions, useLocation, useRouter, Router as Wouter} from 'wouter'
import {MatcherFn} from 'wouter/matcher'
import {JSONObject} from '../utils/utils'
import useData from './useData'
import {Query} from '../utils/api'

export interface RouteNode {
  key?: string
  label?: string
  noBreadcrumb?: boolean
  component?: FunctionComponent
  children?: {
    [key: string]: RouteNode
  }
}

type Params = {[paramName: string]: string | undefined}
type RouteItem = {
  routeNode: RouteNode
  params: Params
  path: string
  key: string
}
type Route = RouteItem[]

function parse(
  segments: string[],
  matcher: MatcherFn,
  routeNode: RouteNode,
  index?: number,
  currentParams?: Params,
): Route | undefined {
  index = index || 0
  currentParams = currentParams || {}

  const result = {
    routeNode: routeNode,
    params: currentParams,
    path: index === 0 ? '/' : segments.slice(0, index + 1).join('/'),
    key: routeNode.key || segments[index],
  }

  const segment = segments[index + 1]
  if (!segment) {
    return [result]
  }

  if (!routeNode.children) {
    // there are no possibilities that could match
    return undefined
  }

  for (const pattern of Object.keys(routeNode.children)) {
    const [matches, params] = matcher(pattern, segment)
    if (matches) {
      const mergedParams = {...currentParams, ...params}
      const nextResults = parse(
        segments,
        matcher,
        routeNode.children[pattern],
        index + 1,
        mergedParams,
      )
      if (nextResults) {
        return [result, ...nextResults]
      }
      // the children do not match the remainder of the path
    }
  }

  // the current segment does not match any possibility
  return undefined
}

interface RouteNodeContextValue {
  routeNode: RouteNode
  params: Params
  route: Route
  path: string
}

const routeContext = createContext({} as RouteNodeContextValue)

export default function useRoute() {
  return useContext(routeContext)
}

export function useRouteData(
  createQuery?: () => Query,
  dependencies?: DependencyList[],
): JSONObject | undefined {
  const {route} = useRoute()
  const data = useData(() => {
    const nextQuery = createQuery ? createQuery() : '*'
    const query = {}
    route.reduce((current: JSONObject, item, index) => {
      if (item.key === '') {
        return current
      }
      const isLast = route.length === index + 1
      const next = {} as JSONObject
      current[item.key] = isLast ? nextQuery : next
      return next
    }, query)
    return query
  }, [route, ...(dependencies || [])])

  if (!data) {
    return undefined
  }
  const result = route.reduce((current: JSONObject, item) => {
    if (item.key === '') {
      return current
    }
    return current[item.key] as JSONObject
  }, data as JSONObject)
  return result
}

function Routes({root}: {root: RouteNode}) {
  const {matcher} = useRouter()
  const [location] = useLocation()
  const segments = location.split('/')
  const match = parse(segments, matcher, root)

  if (!match) {
    return <div>Route does not exist</div>
  }

  const route = match
  const current = route[route.length - 1]
  const {routeNode, params, path} = current
  if (!routeNode.component) {
    return <div>Route does not have a component</div>
  }

  const contextValue = {
    routeNode,
    params,
    route,
    path,
  }

  return (
    <routeContext.Provider value={contextValue}>
      {React.createElement(routeNode.component, {})}
    </routeContext.Provider>
  )
}

interface RouterComponentProps {
  children: ReactNode
}

export function Router({
  root,
  component,
  ...otherProps
}: RouterOptions & {
  root: RouteNode
  component?: FunctionComponent<RouterComponentProps>
}) {
  const routes = <Routes root={root} />
  return (
    <Wouter {...otherProps}>
      {component ? React.createElement(component, {children: routes}) : routes}
    </Wouter>
  )
}
