import {LayoutItem} from '../components/layout/Layout'
import {MSectionRequest} from './graphRequestModels'

export type Layout = {
  id: string
  label: string
  priority: number
  version?: number
  enabled?: boolean
  is_fallback?: boolean
  query?: Record<string, unknown> | null
  overview: LayoutItem
}

export type EntryLayoutState = {
  matching_layouts?: Layout[]
  default_layout_id?: string
  resolved_layout_id?: string
  resolved_archive_request?: MSectionRequest
}
