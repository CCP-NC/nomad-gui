import {User} from 'oidc-client-ts'
import React, {useMemo} from 'react'

import {GraphRequest} from '../models/graphRequestModels'
import {GraphResponse} from '../models/graphResponseModels'
import {ENV} from '../utils/env'
import {removeInternalRefs, resolveAllMDefs} from '../utils/metainfo'
import {JSONObject} from '../utils/types'
import {Api, ApiContext, Config, PostRequestBody} from './ApiContext'
import {useIsApiLoading} from './useApi'
import useAuth from './useAuth'
import {normalizeGraph} from './useData'

function getHeaders(user: User | null | undefined) {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  }
  if (user?.access_token) {
    headers['Authorization'] = `Bearer ${user.access_token}`
  }
  return headers
}

function getUrl(path: string) {
  return `${ENV.API_URL}/${path}`
}

async function post(
  url: string,
  body: PostRequestBody | undefined,
  setLoading: (loading: boolean) => void,
  user: User | null | undefined,
  config: Config | undefined = undefined,
): Promise<unknown> {
  setLoading(true)

  const request: {
    method: string
    url: string
    body: unknown
    response?: unknown
  } = {
    method: 'POST',
    url: url,
    body: body,
  }
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: getHeaders(user),
      body: JSON.stringify(body),
    })

    if (response.ok) {
      const responseData = await response.json()
      if (config?.returnRequest) {
        request.response = responseData
        return request
      } else {
        return responseData
      }
    } else {
      const responseData = await response.json()
      const message = responseData.detail
      throw new Error(
        message || `API request failed with status: ${response.status}`,
      )
    }
  } finally {
    setLoading(false)
  }
}

async function get(
  url: string,
  setLoading: (loading: boolean) => void,
  user: User | null | undefined,
) {
  setLoading(true)
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders(user),
    })

    if (response.ok) {
      return response.json()
    } else {
      const responseData = await response.json()
      const message = responseData.detail
      throw new Error(
        message || `API request failed with status: ${response.status}`,
      )
    }
  } finally {
    setLoading(false)
  }
}

async function restDelete(
  url: string,
  setLoading: (loading: boolean) => void,
  user: User | null | undefined,
) {
  setLoading(true)
  try {
    const response = await fetch(url, {
      method: 'DELETE',
      headers: getHeaders(user),
    })

    if (response.ok) {
      return true
    } else {
      const responseData = await response.json()
      const message = responseData.detail
      throw new Error(
        message || `API request failed with status: ${response.status}`,
      )
    }
  } finally {
    setLoading(false)
  }
}

export function ApiProvider({children}: React.PropsWithChildren) {
  const {user} = useAuth()
  const setLoading = useIsApiLoading()[1]

  const api = useMemo((): Api => {
    return {
      async suggestions(quantities: string[], input: string) {
        const url = getUrl('suggestions')
        return await post(
          url,
          {input: input, quantities: quantities},
          setLoading,
          user,
        )
      },
      async query(
        searchTarget: string,
        search: PostRequestBody,
        config: {returnRequest: boolean},
      ) {
        const url = getUrl(`${searchTarget}/query`)
        return await post(url, search, setLoading, user, config)
      },
      async post(
        path: string,
        body?: Record<string, unknown>,
        config?: Config,
      ) {
        return await post(getUrl(path), body, setLoading, user, config)
      },
      async get(path: string) {
        return await get(getUrl(path), setLoading, user)
      },
      async delete(path: string) {
        return await restDelete(getUrl(path), setLoading, user)
      },
      async searchQuantities(body: Record<string, unknown>) {
        // Convert sets to list
        return await post(
          getUrl('apps/search-quantities'),
          body,
          setLoading,
          user,
        )
      },
      async users(path: string, config: {noLoading?: boolean} = {}) {
        const effectiveSetLoading = config.noLoading ? () => {} : setLoading
        return await get(getUrl(path), effectiveSetLoading, user)
      },
      async groups(path: string, config: {noLoading?: boolean} = {}) {
        const effectiveSetLoading = config.noLoading ? () => {} : setLoading
        return await get(getUrl(path), effectiveSetLoading, user)
      },
      async graph(request: GraphRequest, config: {noLoading?: boolean} = {}) {
        const effectiveSetLoading = config.noLoading ? () => {} : setLoading
        const requestNormalized = normalizeGraph(request as JSONObject)
        // const result = await graphApi(requestNormalized, user || undefined)
        const response = await post(
          getUrl('graph/query'),
          requestNormalized,
          effectiveSetLoading,
          user,
        )
        resolveAllMDefs(response as JSONObject)
        removeInternalRefs(response as JSONObject)
        return response as GraphResponse
      },
    }
  }, [user, setLoading])

  return <ApiContext.Provider value={api}>{children}</ApiContext.Provider>
}
