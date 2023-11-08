import React, {
  ElementType,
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
  Router as WouterRouter,
  RouterOptions as WouterRouterOptions,
  useLocation,
} from 'wouter'

import {DefaultToObject, JSONObject} from '../utils/types'
import useDependencies from './useDependencies'
import {RawSearchParams, useRawSearch} from './useSearch'

class RouteError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'RouteError'
  }
}

export type PathParams = {
  [name: string]: string | string[] | undefined
}

type Redirect = ({
  params,
  relativePath,
}: {
  params: PathParams
  relativePath: (path: string | string[]) => string
}) => string

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export type Route<Request = unknown, Response = unknown, Search = unknown> = {
  path: string
  validateSearch?: (search: RawSearchParams) => Search
  component?: ElementType
  errorComponent?: FunctionComponent
  redirect?: Redirect
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  children?: Route<any, any, any>[]
  queryKey?: string | ((params: PathParams) => string)
  request?:
    | DefaultToObject<Request>
    | ((params: PathParams, search: Search) => DefaultToObject<Request>)
}

export function makeRoute<Request, Response, Search>(
  x: Route<Request, Response, Search>,
) {
  return x
}

export interface RouteMatch<
  Request = unknown,
  Response = unknown,
  Search = unknown,
> {
  route: Route<Request, Response, Search>
  path: string
  params: PathParams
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
    Object.keys(match.params).map((key) => {
      const current = params[key]
      const newValue = match.params[key] as string
      if (current !== undefined) {
        if (typeof current === 'string') {
          params[key] = [current, newValue]
        } else {
          params[key] = [...current, newValue]
        }
      } else {
        params[key] = newValue
      }
    })
    return params
  }, {} as PathParams)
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
  rawSearch: RawSearchParams
}

export type Loader = (
  match: RouteMatch[],
  search: unknown,
) => (() => Promise<(JSONObject | undefined)[]>) | undefined

interface RoutesProps {
  route: Route
  loader?: Loader
}

const context = React.createContext<ContextValue | null>(null)

function renderWithContext(value: ContextValue, component: ElementType) {
  return React.createElement(
    context.Provider,
    {
      value,
    },
    React.createElement(component),
  )
}

function createRelativePath(matchPath: string) {
  return (relativePath: string | string[], search?: Record<string, string>) => {
    const pathSegments =
      typeof relativePath === 'string'
        ? [matchPath, relativePath]
        : [matchPath, ...relativePath]
    const pathString = pathSegments
      .filter((pathSegments) => pathSegments !== '')
      .join('/')
    if (search) {
      const queryString = Object.keys(search)
        .map(
          (key) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(search[key])}`,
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
  const rawSearch = useRawSearch()
  const [data, setData] = useState<
    (JSONObject | undefined)[] | Error | undefined
  >()
  const match = useMemo(
    () => matchRoute(location, normalizedRoute),
    [location, normalizedRoute],
  )
  const [matchHasChanged, queryHasChanged] = useDependencies([match, rawSearch])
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
      return loader(match, rawSearch)
    }
    return undefined
  }, [loader, match, redirect, rawSearch])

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
    // eslint-disable-next-line no-console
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
        rawSearch,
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
      rawSearch,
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

export function useRoute<
  Request = unknown,
  Response = unknown,
  Search = unknown,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
>(route?: Route<Request, Response, Search>) {
  const {match, index, data, location, isLoading, error, rawSearch} =
    useRouteContext()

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
    data: data?.[index] as DefaultToObject<Response>,
    location,
    isLoading,
    error,
    rawSearch,
  }
}

export function useRouteError() {
  const {error} = useRoute()
  return error as Error
}
