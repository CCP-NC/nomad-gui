import axios, {AxiosRequestConfig} from 'axios'
import {User} from 'oidc-client-ts'
import React, {useMemo} from 'react'

import useAuth from '../hooks/useAuth'
import {getHeaders} from '../hooks/utils'
import {GraphRequest} from '../models/graphRequestModels'
import {GraphResponse} from '../models/graphResponseModels'
import {removeInternalRefs, resolveGraphResponseMDefs} from '../utils/metainfo'
import {JSONObject} from '../utils/types'
import {Api, ApiContext, Config, RequestBody} from './ApiContext'
import {useSetIsApiLoading} from './useApi'
import {getUrl, normalizeGraph} from './utils'

export type ApiRequestWithResponse = {
  method: string
  url: string
  body: unknown
  response?: unknown
}

export class ApiError extends Error {
  statusCode: number

  constructor(message: string, statusCode: number) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
  }
}

function catchAxiosError(error: unknown): never {
  if (axios.isAxiosError(error) && error.response) {
    const message = error.response.data.detail
    throw new ApiError(
      message || `API request failed with status: ${error.response.status}`,
      error.response.status,
    )
  }
  throw error
}

function lookForGraphError(data: GraphResponse): void {
  const uploads = data?.uploads
  if (!uploads || typeof uploads !== 'object') {
    return
  }
  for (const projectId in uploads) {
    const errors = (data?.uploads?.[projectId] as {m_errors: unknown})?.m_errors
    if (Array.isArray(errors)) {
      for (const error of errors) {
        if (error.error_type === 'NOACCESS') {
          throw new ApiError("You don't have access to this project", 401)
        }
      }
    }
  }
}

export async function methodWithBody(
  method: 'post' | 'put',
  url: string,
  body: RequestBody | undefined,
  setLoading: (loading: boolean) => void,
  user: User | null | undefined,
  config?: Config,
  params?: AxiosRequestConfig['params'],
) {
  const effectiveSetLoading = config?.noLoading ? () => {} : setLoading
  effectiveSetLoading(true)

  try {
    const contentType =
      body instanceof FormData ? 'multipart/form-data' : config?.contentType
    const response = await axios[method](url, body, {
      headers: getHeaders(user, contentType),
      onUploadProgress: config?.onUploadProgress,
      params,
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
    effectiveSetLoading(false)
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
  params?: AxiosRequestConfig['params'],
): Promise<unknown> =>
  methodWithBody('put', url, body, setLoading, user, config, params)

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

function mergeHeaders(
  user: User | null | undefined,
  additionalHeaders?: HeadersInit,
): Headers {
  const headers = new Headers(getHeaders(user))
  if (additionalHeaders) {
    const extras = new Headers(additionalHeaders)
    extras.forEach((value, key) => headers.set(key, value))
  }
  return headers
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
  const setLoading = useSetIsApiLoading()

  const api = useMemo((): Api => {
    return {
      async suggestions(
        quantities: {name: string; size?: number}[],
        input: string,
        query?: Record<string, unknown>,
        owner?: string,
      ) {
        const url = getUrl('suggestions')
        return await post(
          url,
          {input, quantities, query, owner},
          setLoading,
          user,
        )
      },
      async query(search: RequestBody, config: Config) {
        const url = getUrl('entries/query')
        return await post(url, search, setLoading, user, config)
      },
      async post(
        path: string,
        body?: Record<string, unknown>,
        config?: Config,
      ) {
        return await post(getUrl(path), body, setLoading, user, config)
      },
      async put(
        path: string,
        body?: RequestBody,
        config?: Config,
        params?: AxiosRequestConfig['params'],
      ) {
        return await put(getUrl(path), body, setLoading, user, config, params)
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
      async stream(relativeUrl: string, init?: RequestInit) {
        return await fetch(getUrl(relativeUrl), {
          ...init,
          headers: mergeHeaders(user, init?.headers),
        })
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
        const response = await post(
          getUrl('graph/query'),
          requestNormalized,
          effectiveSetLoading,
          user,
        )
        const source = JSON.parse(JSON.stringify(response)) as GraphResponse
        await resolveGraphResponseMDefs(
          response as JSONObject,
          async (definitionId) => {
            const packageDefinition = (await get(
              getUrl(`metainfo/${definitionId}`),
              () => {},
              user,
              undefined,
            )) as {
              data?: JSONObject
              entry_id?: string
              upload_id?: string
            }
            return {
              packageDefinition: packageDefinition.data as JSONObject,
              entryId: packageDefinition.entry_id,
              uploadId: packageDefinition.upload_id,
            }
          },
        )
        removeInternalRefs(response as JSONObject)
        const result = Object.assign(response as GraphResponse, {
          source,
        })
        lookForGraphError(result)
        return result
      },
    }
  }, [user, setLoading])

  return <ApiContext.Provider value={api}>{children}</ApiContext.Provider>
}
