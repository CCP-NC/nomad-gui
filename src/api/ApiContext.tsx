import {AxiosProgressEvent, AxiosRequestConfig} from 'axios'
import {createContext} from 'react'
import {atom} from 'recoil'

import {AppToken} from '../models/appTokenModels'
import {GraphRequest} from '../models/graphRequestModels'
import {GraphResponse} from '../models/graphResponseModels'
import {RestUserGroup} from '../models/groupTypes'
import {RestUsers} from '../utils/types'

export type AnyObject = {[key: string]: unknown}
export type RequestBody = AnyObject | FormData
export type ProgressEvent = AxiosProgressEvent

export type Config = {
  returnRequest?: boolean
  contentType?: string
  onUploadProgress?: (progressEvent: ProgressEvent) => void
}

export type GraphResponseWithSource = GraphResponse & {
  source: GraphResponse
}

export type Api = {
  query(
    searchTarget: string,
    search: RequestBody,
    config: {returnRequest: boolean},
  ): Promise<unknown>
  suggestions(quantities: string[], input: string): Promise<unknown>
  get<T = unknown>(
    relativeUrl: string,
    axiosConfig?: AxiosRequestConfig,
    config?: {noLoading?: boolean},
  ): Promise<T>
  stream(relativeUrl: string, init?: RequestInit): Promise<Response>
  post(url: string, body?: RequestBody, config?: Config): Promise<unknown>
  put(
    url: string,
    body?: RequestBody,
    config?: Config,
    params?: AxiosRequestConfig['params'],
  ): Promise<unknown>
  delete(url: string): Promise<unknown>
  searchQuantities(body: Record<string, unknown>): Promise<unknown>
  users(
    path: string,
    config?: {noLoading?: boolean},
  ): Promise<{data: RestUsers}>
  groups(
    path: string,
    config?: {noLoading?: boolean},
  ): Promise<{data: RestUserGroup[]}>
  graph(
    request: GraphRequest,
    config?: {noLoading?: boolean},
  ): Promise<GraphResponseWithSource>
  appToken(expiresInS: number): Promise<AppToken>
}

export const ApiContext = createContext<Api | undefined>(undefined)

export const isApiLoadingState = atom({
  key: `isApiLoadingState`,
  default: false,
})
