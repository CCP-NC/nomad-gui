import {Theme, SxProps as MuiSxProps} from '@mui/material'

export interface SxProps {
  sx?: MuiSxProps<Theme>
}

export type JSONValue =
  | string
  | number
  | boolean
  | JSONObject
  | Array<JSONValue>
export type JSONObject = {[key: string]: JSONValue}
export type Filter = JSONObject
export type Data = JSONObject

export type DefaultToObject<T> = T extends object ? T : JSONObject
