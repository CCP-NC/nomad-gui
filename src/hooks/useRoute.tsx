import React, {
  FunctionComponent,
  ReactElement,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {ErrorBoundary} from 'react-error-boundary'
import {
  Params,
  Router as WouterRouter,
  RouterOptions as WouterRouterOptions,
  useLocation,
} from 'wouter'
import {JSONObject} from '../utils/utils'
import useDependencies from './useDependencies'
import {useSearch} from 'wouter/use-location'

class RouteError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'RouteError'
  }
}

// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface Register {
  // route: Route<RouteWithQuery>
}

type Route = Register extends {
  route: BaseRoute<infer T>
}
  ? T
  : BaseRoute

type Redirect = ({
  params,
  relativePath,
}: {
  params: Params
  relativePath: (path: string | string[], query?: QueryParams) => string
}) => string

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type BaseRoute<T extends BaseRoute = BaseRoute<any>> = {
  path: string
  component?: FunctionComponent
  errorComponent?: FunctionComponent
  redirect?: Redirect
  children?: T[]
}

export interface RouteMatch {
  route: Route
  path: string
  params: Params
}

function getPath(match: RouteMatch[], index?: number) {
  index = index || match.length - 1
  return match
    .slice(0, index + 1)
    .map((match) => match.path)
    .join('/')
}

function getParams(match: RouteMatch[], index?: number) {
  index = index || match.length - 1
  return match.slice(0, index + 1).reduce((params, match) => {
    return {...params, ...match.params}
  }, {} as Params)
}

export function matchRoute(
  path: string,
  route: Route,
): RouteMatch[] | undefined {
  const pattern = route.path
  const matchesAll = pattern === '*'

  const [head, tail] = (function split() {
    if (matchesAll) {
      return [path]
    }
    return path.split(/\/(.*)/, 2)
  })()

  const [matches, params] = (function match() {
    if (matchesAll) {
      return [true, {}]
    }
    if (pattern[0] === ':') {
      return [true, {[pattern.substring(1)]: head}]
    }
    return [pattern === head, {}]
  })()

  if (!matches) {
    return undefined
  }

  const routeMatch = {
    route,
    path: head,
    params,
  }

  if (tail === undefined) {
    return [routeMatch]
  }

  if (tail !== undefined && route.children) {
    const childMatches = route.children
      .map((route) => matchRoute(tail, route) as RouteMatch[])
      .filter((match) => !!match)
      .sort((a, b) => b.length - a.length)
      .filter(
        (match, index, childMatches) => match.length === childMatches[0].length,
      )

    const nonMatchAllChildMatches = childMatches.filter(
      (match) => match[match.length - 1].route.path !== '*',
    )

    const nonVariableMatchingChildMatches = nonMatchAllChildMatches.filter(
      (match) => match[match.length - 1].route.path[0] !== ':',
    )

    if (nonVariableMatchingChildMatches.length > 0) {
      return [routeMatch, ...nonVariableMatchingChildMatches[0]]
    }
    if (nonMatchAllChildMatches.length > 0) {
      return [routeMatch, ...nonMatchAllChildMatches[0]]
    }
    if (childMatches.length > 0) {
      return [routeMatch, ...childMatches[0]]
    }
  }

  return undefined
}

const normalizedRoutes = new Map<Route, Route>()

export function normalizeRoute(route: Route): Route {
  if (route.children) {
    route = {
      ...route,
      children: route.children.map((route) => {
        let normalizedRoute = normalizedRoutes.get(route)
        if (normalizedRoute) {
          return normalizedRoute
        }
        normalizedRoute = {path: ''}
        normalizedRoutes.set(route, normalizedRoute)
        Object.assign(normalizedRoute, normalizeRoute(route))

        return normalizedRoute
      }),
    }
  }
  const path = route.path.split('/')
  route = {
    ...route,
    path: path[path.length - 1],
  }
  for (let index = path.length - 2; index >= 0; index--) {
    route = {
      path: path[index],
      children: [route],
    }
  }
  return route
}

interface ContextValue {
  location: string
  index: number
  match: RouteMatch[]
  element?: ReactElement
  data?: (JSONObject | undefined)[]
  isLoading: boolean
  error?: Error
}

export type Loader = (
  match: RouteMatch[],
  query: QueryParams,
) => (() => Promise<(JSONObject | undefined)[]>) | undefined

interface RoutesProps {
  route: Route
  loader?: Loader
}

const context = React.createContext<ContextValue | null>(null)

function renderWithContext(value: ContextValue, component: FunctionComponent) {
  return React.createElement(context.Provider, {
    value,
    children: React.createElement(component),
  })
}

export type QueryParams = {[key: string]: string}

export function useQuery() {
  const queryString = useSearch()
  return useMemo(() => {
    if (queryString[0] !== '?') {
      return {}
    }
    const urlSearchParams = new URLSearchParams(queryString.substring(1))
    return Object.fromEntries(urlSearchParams.entries()) as QueryParams
  }, [queryString])
}

function createRelativePath(matchPath: string) {
  return (relativePath: string | string[], query?: QueryParams) => {
    const pathSegments =
      typeof relativePath === 'string'
        ? [matchPath, relativePath]
        : [matchPath, ...relativePath]
    const pathString = pathSegments
      .filter((pathSegments) => pathSegments !== '')
      .join('/')
    if (query) {
      const queryString = Object.keys(query)
        .map(
          (key) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(query[key])}`,
        )
        .join('&')
      return `${pathString}?${queryString}`
    }
    return pathString
  }
}

function Routes({route, loader}: RoutesProps) {
  const normalizedRoute = useMemo(() => normalizeRoute(route), [route])
  const lastRenderResult = useRef(<></>)
  const currentLoad = useRef<unknown>()
  const [location, setLocation] = useLocation()
  const query = useQuery()
  const [data, setData] = useState<
    (JSONObject | undefined)[] | Error | undefined
  >()
  const match = useMemo(
    () => matchRoute(location, normalizedRoute),
    [location, normalizedRoute],
  )
  const [matchHasChanged, queryHasChanged] = useDependencies([match, query])
  const redirect = match && match[match.length - 1].route.redirect

  useEffect(() => {
    if (redirect) {
      const path = getPath(match)
      setLocation(
        redirect({
          params: getParams(match),
          relativePath: createRelativePath(path),
        }),
      )
    }
  }, [match, setLocation, redirect])

  const load = useMemo(() => {
    if (loader && match && !redirect) {
      return loader(match, query)
    }
    return undefined
  }, [loader, match, redirect, query])

  const currentData =
    !load || matchHasChanged || queryHasChanged ? undefined : data

  useEffect(() => {
    if (load) {
      currentLoad.current = load
      load()
        .then((data) => {
          if (currentLoad.current === load) {
            setData(data)
          }
        })
        .catch((error) => {
          if (currentLoad.current === load) {
            if (error instanceof Error) {
              setData(error)
            } else if (typeof error === 'string') {
              setData(new Error(error))
            } else {
              setData(new Error('Unexpected loading error.'))
            }
          }
        })
      return () => {
        currentLoad.current = undefined
      }
    }
  }, [setData, load, currentLoad])

  const isLoading = !!load && (matchHasChanged || queryHasChanged)

  const renderRootError = (error: Error) => {
    console.error(error)
    if (route.errorComponent) {
      const contextValue = {
        match: [
          {
            route,
            path: location,
            params: {},
          },
        ],
        isLoading: false,
        location,
        index: 0,
        error,
      }
      return renderWithContext(contextValue, route.errorComponent)
    }
    return <div>{error.message}</div>
  }

  if (!match) {
    return renderRootError(
      new RouteError(`There is no matching route for ${location}`),
    )
  }

  if (!match[match.length - 1].route.component) {
    return renderRootError(
      new RouteError(
        `The matching route for ${location} does not provide a component to render.`,
      ),
    )
  }

  if (currentData instanceof Error) {
    return renderRootError(currentData)
  }

  const renderRouteSegment = (index: number, element: ReactElement) => {
    const partialContextValue = {
      match,
      location,
      data: currentData as (JSONObject | undefined)[] | undefined,
      isLoading,
      index,
    }
    const {component, errorComponent} = match[index].route
    if (component) {
      element = renderWithContext({...partialContextValue, element}, component)
    }
    if (errorComponent) {
      const fallbackRenderer = ({error}: {error: Error}) => {
        const contextValue = {
          ...partialContextValue,
          element: <></>,
          error,
        }
        return renderWithContext(contextValue, errorComponent)
      }
      element = (
        <ErrorBoundary fallbackRender={fallbackRenderer}>
          {element}
        </ErrorBoundary>
      )
    }
    return element
  }

  if (isLoading || redirect) {
    // Return old renderRouteSegment, while waiting for data
    return renderRouteSegment(0, lastRenderResult.current)
  }

  // Rerender whole route
  let element = <></>
  for (let index = match.length - 1; index > 0; index--) {
    element = renderRouteSegment(index, element)
  }
  lastRenderResult.current = element
  return renderRouteSegment(0, element)
}

export function Router({
  route,
  loader,
  ...otherProps
}: WouterRouterOptions & RoutesProps) {
  return (
    <WouterRouter {...otherProps}>
      <Routes route={route} loader={loader} />
    </WouterRouter>
  )
}

function useRouteContext() {
  const contextValue = useContext(context)
  if (!contextValue) {
    throw new Error(
      'No route context. Did you forget to wrap your components in <Route>.',
    )
  }
  return contextValue
}

export function Outlet() {
  const {element} = useRouteContext()
  return element || null
}

export function useRoute() {
  const {match, index, data, location, isLoading, error} = useRouteContext()

  const params = getParams(match, index)
  const path = getPath(match, index)
  const relativePath = createRelativePath(path)

  const localMatch = useMemo(() => {
    return match.slice(0, index + 1)
  }, [match, index])

  return {
    isLeaf: match.length === index + 1,
    index,
    match: localMatch,
    fullMatch: match,
    path,
    relativePath,
    params,
    data: data?.[index],
    location,
    isLoading,
    error,
  }
}

export function useRouteError() {
  const {error} = useRoute()
  return error as Error
}
