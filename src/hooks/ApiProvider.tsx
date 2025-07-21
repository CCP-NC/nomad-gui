import {User} from 'oidc-client-ts'
import React, {useMemo} from 'react'

import {ENV} from '../utils/env'
import {ApiContext, Config, PostRequestBody} from './ApiContext'
import {useIsApiLoading} from './useApi'
import useAuth from './useAuth'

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

  const api = useMemo(() => {
    return {
      suggestions: async (quantities: string[], input: string) => {
        const url = getUrl('suggestions')
        return await post(
          url,
          {input: input, quantities: quantities},
          setLoading,
          user,
        )
      },
      query: async (
        searchTarget: string,
        search: PostRequestBody,
        config: {returnRequest: boolean},
      ) => {
        const url = getUrl(`${searchTarget}/query`)
        return await post(url, search, setLoading, user, config)
      },
      post: async (
        path: string,
        body?: Record<string, unknown>,
        config?: Config,
      ) => {
        return await post(getUrl(path), body, setLoading, user, config)
      },
      get: async (path: string) => {
        return await get(getUrl(path), setLoading, user)
      },
      delete: async (path: string) => {
        return await restDelete(getUrl(path), setLoading, user)
      },
      app: async (path: string) => {
        const url = `${ENV.API_URL.replace(
          '/api/v1',
          '/apps/entry-points',
        )}/${path}`
        return await get(url, setLoading, user)
      },
      apps: async () => {
        const url = ENV.API_URL.replace('/api/v1', '/apps/entry-points')
        return await get(url, setLoading, user)
      },
      searchQuantities: async (body: Record<string, unknown>) => {
        // Convert sets to list
        const url = ENV.API_URL.replace('/api/v1', '/apps/search-quantities')
        return await post(url, body, setLoading, user)
      },
      users: async (path: string, config: {noLoading?: boolean} = {}) => {
        const effectiveSetLoading = config.noLoading ? () => {} : setLoading
        return await get(getUrl(path), effectiveSetLoading, user)
      },
      groups: async (path: string, config: {noLoading?: boolean} = {}) => {
        const effectiveSetLoading = config.noLoading ? () => {} : setLoading
        return await get(getUrl(path), effectiveSetLoading, user)
      },
    }
  }, [user, setLoading])

  return <ApiContext.Provider value={api}>{children}</ApiContext.Provider>
}
