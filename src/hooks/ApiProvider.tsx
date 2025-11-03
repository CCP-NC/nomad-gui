import axios, {AxiosRequestConfig} from 'axios'
import {User} from 'oidc-client-ts'
import React, {useMemo} from 'react'

import {GraphRequest} from '../models/graphRequestModels'
import {GraphResponse} from '../models/graphResponseModels'
import {ENV} from '../utils/env'
import {removeInternalRefs, resolveAllMDefs} from '../utils/metainfo'
import {JSONObject} from '../utils/types'
import {Api, ApiContext, Config, RequestBody} from './ApiContext'
import {useIsApiLoading} from './useApi'
import useAuth from './useAuth'
import {normalizeGraph} from './useData'

type ApiRequestWithResponse = {
  method: string
  url: string
  body: unknown
  response?: unknown
}

function getHeaders(
  user: User | null | undefined,
  contentType?: string | null,
) {
  const headers: HeadersInit = {
    Accept: 'application/json',
    ...(contentType === null
      ? {}
      : {'Content-Type': contentType ?? 'application/json'}),
  }
  if (user?.access_token) {
    headers['Authorization'] = `Bearer ${user.access_token}`
  }
  return headers
}

function getUrl(path: string) {
  if (/^https?:\/\//i.test(path)) {
    return path
  }
  const base = ENV.API_URL?.replace(/\/+$/, '') || ''
  const rel = path.replace(/^\/+/, '')
  return `${base}/${rel}`
}

function catchAxiosError(error: unknown): never {
  if (axios.isAxiosError(error) && error.response) {
    const message = error.response.data.detail
    throw new Error(
      message || `API request failed with status: ${error.response.status}`,
    )
  }
  throw error
}

async function methodWithBody(
  method: 'post' | 'put',
  url: string,
  body: RequestBody | undefined,
  setLoading: (loading: boolean) => void,
  user: User | null | undefined,
  config?: Config,
) {
  setLoading(true)

  try {
    const contentType =
      body instanceof FormData ? 'multipart/form-data' : config?.contentType
    const response = await axios[method](url, body, {
      headers: getHeaders(user, contentType),
      onUploadProgress: config?.onUploadProgress,
    })

    if (config?.returnRequest) {
      return {
        method: method.toUpperCase(),
        url,
        body,
        response: response.data,
      } satisfies ApiRequestWithResponse
    } else {
      return response.data
    }
  } catch (error) {
    catchAxiosError(error)
  } finally {
    setLoading(false)
  }
}

const post = (
  url: string,
  body: RequestBody | undefined,
  setLoading: (loading: boolean) => void,
  user: User | null | undefined,
  config?: Config,
): Promise<unknown> =>
  methodWithBody('post', url, body, setLoading, user, config)

const put = (
  url: string,
  body: RequestBody | undefined,
  setLoading: (loading: boolean) => void,
  user: User | null | undefined,
  config?: Config,
): Promise<unknown> =>
  methodWithBody('put', url, body, setLoading, user, config)

async function get(
  url: string,
  setLoading: (loading: boolean) => void,
  user: User | null | undefined,
  axiosConfig?: AxiosRequestConfig,
) {
  setLoading(true)

  try {
    const response = await axios.get(url, {
      ...axiosConfig,
      headers: {
        ...getHeaders(user),
        ...(axiosConfig?.headers ?? {}),
      },
    })
    return response.data
  } catch (error) {
    catchAxiosError(error)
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
    await axios.delete(url, {
      headers: getHeaders(user),
    })
    return true
  } catch (error) {
    catchAxiosError(error)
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
      async query(searchTarget: string, search: RequestBody, config: Config) {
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
      async put(path: string, body?: RequestBody, config?: Config) {
        return await put(getUrl(path), body, setLoading, user, config)
      },
      async get<T = unknown>(
        relativeUrl: string,
        axiosConfig?: AxiosRequestConfig,
        config?: {noLoading?: boolean},
      ): Promise<T> {
        const effectiveSetLoading = config?.noLoading ? () => {} : setLoading
        return (await get(
          getUrl(relativeUrl),
          effectiveSetLoading,
          user,
          axiosConfig,
        )) as T
      },
      async downloadFile(path: string, fileName: string) {
        const res = await get(getUrl(path), setLoading, user, {
          responseType: 'blob',
        })
        const blob = new Blob([res])
        const link = document.createElement('a')
        link.href = window.URL.createObjectURL(blob)
        link.download = fileName
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(link.href)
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
