import {createContext} from 'react'
import {atom} from 'recoil'

export interface PostRequestBody {
  [key: string]: unknown
}

export interface Config {
  returnRequest: boolean
}

export type Api = {
  query: (
    searchTarget: string,
    search: PostRequestBody,
    config: {returnRequest: boolean},
  ) => Promise<unknown>
  suggestions: (quantities: string[], input: string) => Promise<unknown>
  get: (url: string) => Promise<unknown>
  post: (
    url: string,
    body: Record<string, unknown>,
    config: Config | undefined,
  ) => Promise<unknown>
  delete: (url: string) => Promise<unknown>
  app: (path: string) => Promise<unknown>
  apps: () => Promise<unknown>
  searchQuantities: (body: Record<string, unknown>) => Promise<unknown>
}

export const ApiContext = createContext<Api | undefined>(undefined)

export const isApiLoadingState = atom({
  key: `isApiLoadingState`,
  default: false,
})
