import React, {
  FunctionComponent,
  ReactElement,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {Params} from 'wouter'
import {JSONObject} from '../utils/utils'
import {
  RouterOptions as WouterRouterOptions,
  Router as WouterRouter,
  useLocation,
} from 'wouter'
import useTrackChanges from './useTrackChanges'
import {ErrorBoundary} from 'react-error-boundary'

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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type BaseRoute<T extends BaseRoute = BaseRoute<any>> = {
  path: string
  component?: FunctionComponent
  errorComponent?: FunctionComponent
  children?: T[]
}

export interface RouteMatch {
  route: Route
  path: string
  params: Params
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
) => (() => Promise<(JSONObject | undefined)[]>) | undefined

interface RoutesProps {
  route: Route
  loader?: Loader
}

const context = React.createContext<ContextValue>({} as ContextValue)

function renderWithContext(value: ContextValue, component: FunctionComponent) {
  return React.createElement(context.Provider, {
    value,
    children: React.createElement(component),
  })
}

function Routes({route, loader}: RoutesProps) {
  const normalizedRoute = useMemo(() => normalizeRoute(route), [route])
  const lastRenderResult = useRef(<></>)
  const [location] = useLocation()
  const [data, setData] = useState<
    (JSONObject | undefined)[] | Error | undefined
  >()
  const match = useMemo(
    () => matchRoute(location, normalizedRoute),
    [location, normalizedRoute],
  )
  const [matchHasChanged] = useTrackChanges([match])

  const load = useMemo(() => {
    if (loader && match) {
      return loader(match)
    }
    return undefined
  }, [loader, match])

  const currentData = !load || matchHasChanged ? undefined : data

  useEffect(() => {
    if (load) {
      load()
        .then((data) => {
          setData(data)
        })
        .catch((error) => {
          if (error instanceof Error) {
            setData(error)
          } else if (typeof error === 'string') {
            setData(new Error(error))
          } else {
            setData(new Error('Unexpected loading error.'))
          }
        })
    }
  }, [setData, load])

  const isLoading = !!load && matchHasChanged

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

  if (isLoading) {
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

export function Outlet() {
  const {element} = useContext(context)
  return element || null
}

export function useRoute() {
  const {match, index, data, location, isLoading, error} = useContext(context)

  const params = match.slice(0, index + 1).reduce((params, match) => {
    return {...params, ...match.params}
  }, {} as Params)

  const path = match
    .slice(0, index + 1)
    .map((match) => match.path)
    .join('/')

  const relativePath = (...items: string[]) => {
    return [path, ...items].join('/')
  }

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

export function useRouteData() {
  const {data} = useRoute()
  return data as JSONObject
}

export function useRouteError() {
  const {error} = useRoute()
  return error as Error
}
