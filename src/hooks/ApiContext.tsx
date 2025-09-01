import {createContext} from 'react'
import {atom} from 'recoil'

import {GraphRequest} from '../models/graphRequestModels'
import {GraphResponse, GroupResponse} from '../models/graphResponseModels'
import {RestUsers} from '../utils/types'

export interface PostRequestBody {
  [key: string]: unknown
}

export interface Config {
  returnRequest: boolean
}

export type Api = {
  query(
    searchTarget: string,
    search: PostRequestBody,
    config: {returnRequest: boolean},
  ): Promise<unknown>
  suggestions(quantities: string[], input: string): Promise<unknown>
  get(url: string): Promise<unknown>
  post(
    url: string,
    body?: Record<string, unknown>,
    config?: Config,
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
  ): Promise<{data: GroupResponse[]}>
  graph(
    request: GraphRequest,
    config?: {noLoading?: boolean},
  ): Promise<GraphResponse>
}

export const ApiContext = createContext<Api | undefined>(undefined)

export const isApiLoadingState = atom({
  key: `isApiLoadingState`,
  default: false,
})
