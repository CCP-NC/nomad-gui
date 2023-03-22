import {useMemo} from 'react'
import {matchRoutes, useLocation} from 'react-router-dom'

const routes = [
  {
    path: '/uploads',
    entity: {uploads: true},
    children: [
      {
        path: ':uploadId',
        entity: {upload: true},
        children: [
          {
            path: 'entries',
            entity: {entries: true},
            children: [
              {
                entity: {entry: true},
                path: ':entryId/*',
              },
            ],
          },
        ],
      },
    ],
  },
]

export interface Entities {
  uploads?: boolean
  upload?: boolean
  entries?: boolean
  entry?: boolean
}

export interface PathSegment {
  pathname: string
  value: string
  entity: Entities
}

export interface Route extends Entities {
  uploadId?: string
  entryId?: string
  path: PathSegment[]
  previousPathname?: string
  pathname: string
}

export function useRoute(): Route {
  const location = useLocation()

  return useMemo(() => {
    const match = matchRoutes(routes, location)
    if (!match) {
      return {
        path: [],
        pathname: '/',
      }
    }

    const finalMatch = match[match.length - 1]
    const result: Route = {
      ...finalMatch.params,
      ...match.reduce(
        (entities, match) => ({...entities, ...match.route.entity}),
        {},
      ),
      path: match.map((match) => ({
        pathname: match.pathname,
        value: match.pathname.slice(match.pathname.lastIndexOf('/') + 1),
        entity: match.route.entity,
      })),
      pathname: finalMatch.pathname,
    }

    result.previousPathname =
      match.length > 1 ? match[match.length - 2].pathname : '/'

    return result
  }, [location])
}
