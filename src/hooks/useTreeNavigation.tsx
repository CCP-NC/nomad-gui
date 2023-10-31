import {Route} from './useRoute'
import {useMemo, useCallback, useState} from 'react'
import {TreeData} from '../components/navigation/TreeNavigation'
import {useDataForRoute} from './useData'
import {EntryResponse, UploadResponse} from '../models/responseModels'
import {EntryRequest, UploadRequest} from '../models/requestModels'
import {removeSubPaths} from '../components/navigation/utils'
import merge from 'lodash/merge'

interface TreeNavigationHooks {
  request: TreeData<string | number>
  setRequestOnNavigate: (filePath: string, type: string) => void
  setRequestOnToggle: (filePaths: string[], type: string) => void
  data: UploadResponse | EntryResponse | undefined
}

export function useTreeNavigation(
  initialRequest: EntryRequest | UploadRequest,
  navigationRoute: Route<
    EntryRequest | UploadRequest,
    EntryResponse | UploadResponse
  >,
): TreeNavigationHooks {
  /**
   * Manages the state of navigation tree pane.
   *
   * @param initialRequest - the initial request relative to the base url. When unfolding more items, new
   * routes is appended to the initial request.
   * @param navigationRoute - the base route.
   * @returns data - data corresponding to the request and the base route.
   * @returns setRequestOnNavigate - function to handle request change when route changes.
   * @returns setRequestOnToggle - function to handle request change when toggling tree elements.
   * @returns request - updated request corresponding to the current route.
   */
  const [request, setRequest] = useState(initialRequest)

  const updateRequest = useCallback(
    (
      req: TreeData<string | number>,
      segments: string[],
      value: TreeData<string | number>,
    ): TreeData<string | number> => {
      if (segments.length === 1) {
        return req
      }

      const lastSegment = segments.pop()

      let currentReq = req
      for (const segment of segments) {
        if (
          typeof currentReq[segment] !== 'object' ||
          currentReq[segment] === null
        ) {
          currentReq[segment] = {}
        }
        currentReq = currentReq[segment] as TreeData<string | number>
      }

      if (lastSegment) {
        currentReq[lastSegment] = value
      }

      return req
    },
    [],
  )

  const data = useDataForRoute(request, navigationRoute)

  const setRequestOnNavigate = useCallback(
    (relativePath: string, type: string) => {
      const pathSegments = relativePath.split('/')
      pathSegments.unshift(type)
      const valueToAppend = {
        m_request: {
          directive: 'plain',
          depth: 2,
        },
      }
      if (pathSegments.length > 1) {
        setRequest((req) => {
          return updateRequest(
            req as TreeData<string | number>,
            pathSegments,
            valueToAppend,
          )
        })
      }
    },
    [],
  )

  const setRequestOnToggle = useCallback(
    (relativePaths: string[], type: string) => {
      const updatedRelativePaths = removeSubPaths(relativePaths)
      const initReq = {}
      const valueToAppend = {
        m_request: {
          directive: 'plain',
          depth: 2,
        },
      }
      updatedRelativePaths.forEach((path) => {
        const tempPath = path.split('/')
        tempPath.unshift(type)
        updateRequest(initReq, tempPath, valueToAppend)
      })
      setRequest((req) => merge({}, req, initReq))
    },
    [],
  )

  return useMemo(
    () => ({
      request: request as TreeData<string | number>,
      data,
      setRequestOnNavigate,
      setRequestOnToggle,
    }),
    [request, data],
  )
}
