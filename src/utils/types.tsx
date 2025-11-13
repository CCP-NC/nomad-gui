import {SxProps as MuiSxProps, Theme} from '@mui/material'
import {User as OIDCUser} from 'oidc-client-ts'

import {AggregationPagination} from '../models/graphRequestModels'
import {GroupResponse} from '../models/graphResponseModels'

export interface SxProps {
  sx?: MuiSxProps<Theme>
}

export type JSONValue =
  | string
  | number
  | boolean
  | JSONObject
  | Array<JSONValue>
  | null
export type JSONObject = {[key: string]: JSONValue}
export type Filter = JSONObject
export type Data = JSONObject

export type DefaultToObject<T> = T extends object ? T : JSONObject

export type PageBasedPagination = Pick<
  AggregationPagination,
  'page' | 'page_size' | 'order' | 'order_by'
>

export interface RestUser extends OIDCUser {
  name: string
  first_name: string
  last_name: string
  affiliation: string
  affiliation_address: string
  user_id: string
  username: string
}

export type RestUsers = RestUser[]

export type RestUsersResponse = {
  data: RestUsers
}

export type RestGroupsResponse = {
  data: GroupResponse[]
}

export interface EntryReference {
  targetMainfile: string
  targetProjectId: string
  targetEntryId: string
}
