import React, {
  FunctionComponent,
  ReactElement,
  useCallback,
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

interface ContextValue {
  index: number
  match: RouteMatch[]
  data?: (JSONObject | undefined)[]
  element: ReactElement | null
  location: string
  isLoading: boolean
}

export type Loader = (
  match: RouteMatch[],
) => (() => Promise<(JSONObject | undefined)[]>) | undefined

interface RoutesProps {
  route: Route
  loader?: Loader
}

const context = React.createContext<ContextValue>({} as ContextValue)

function Routes({route, loader}: RoutesProps) {
  const lastRenderResult = useRef(<></>)
  const [location] = useLocation()
  const [data, setData] = useState<(JSONObject | undefined)[] | undefined>()
  const match = useMemo(() => matchRoute(location, route), [location, route])
  const [matchHasChanged, dataHasChanged] = useTrackChanges([match, data])

  const load = useMemo(() => {
    if (loader && match) {
      return loader(match)
    }
    return undefined
  }, [loader, match])

  useEffect(() => {
    if (load) {
      load()
        .then((data) => {
          setData(data)
        })
        .catch(() => {
          // TODO proper error handling
          setData([{} as JSONObject])
        })
    }
  }, [setData, load])

  const render = useCallback(
    (component: FunctionComponent, contextValue: ContextValue) => {
      return React.createElement(context.Provider, {
        value: contextValue,
        children: React.createElement(component, {}),
      })
    },
    [],
  )

  if (!match) {
    console.error('Cannot render because the path does not match any route.')
    return <div>There is no matching route for {location}</div>
  }

  if (!match[match.length - 1].route.component) {
    console.error('Cannot render because the route does not have a component.')
    return (
      <div>
        The matching route for {location} does not provide a component to
        render.
      </div>
    )
  }

  const rootComponent = route.component || Outlet
  const partialContextValue = {
    match,
    location,
    data,
  }
  if (load && matchHasChanged) {
    // Return old render, while waiting for data
    return render(rootComponent, {
      index: 0,
      element: lastRenderResult.current,
      isLoading: true,
      ...partialContextValue,
    })
  } else if ((load && dataHasChanged) || (!load && matchHasChanged)) {
    // Rerender
    let element = <></>
    for (let index = match.length - 1; index > 0; index--) {
      const component = match[index].route.component
      if (component) {
        element = render(component, {
          index,
          element,
          isLoading: false,
          ...partialContextValue,
        })
      }
    }
    lastRenderResult.current = element
    return render(rootComponent, {
      index: 0,
      element,
      isLoading: false,
      ...partialContextValue,
    })
  } else {
    console.error('Reach a state that is considered impossible.')
    return render(rootComponent, {
      index: 0,
      element: lastRenderResult.current,
      isLoading: true,
      ...partialContextValue,
    })
  }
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
  return element
}

export function useRoute() {
  const {match, index, data, location, isLoading} = useContext(context)

  const params = match.slice(0, index + 1).reduce((params, match) => {
    return {...params, ...match.params}
  }, {} as Params)

  return {
    isLast: match.length === index + 1,
    match: match.slice(index),
    path: match[index].path,
    params,
    data: data?.[index],
    location,
    isLoading,
  }
}
