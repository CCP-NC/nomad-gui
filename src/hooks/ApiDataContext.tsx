import {createContext} from 'react'

export type ApiData = {
  description?: string
  method?: string
  url?: string
  body?: unknown
  response?: unknown
}

export const ApiDataContext = createContext<ApiData | null>(null)
