import React from 'react'
import {
  UploadQuery,
  UploadsQuery,
  EntryQuery,
  EntriesQuery,
} from '../models/queryModels'
import {EntryResponse, UploadResponse} from '../models/responseModels'
import {Params} from 'wouter'

export interface Test<T = unknown> {
  data: T
}

type Upload = (x: UploadQuery) => UploadResponse
type QueryType<T> = T extends (x: infer Q) => any ? Q : unknown
type ResponseType<T> = T extends (x: any) => infer R ? R : unknown

interface Route<T, R = ResponseType<T>> {
  query: QueryType<T> | ((params: Params) => QueryType<T>)
  component: React.FC<{data: R}>
}

export const route: Route<Upload> = {
  query: {
    upload_name: '*',
  },
  component: ({data}) => {
    return (
      <>
        <div>{data.upload_name}</div>
        <div>{data.upload_id}</div>
      </>
    )
  },
}

function getRouteData<T>(route: Route<T>): ResponseType<T> {
  return {} as ResponseType<T>
}

function getData<T>(query: QueryType<T>): ResponseType<T> {
  return {} as ResponseType<T>
}

const r = getRouteData(route)
const x = getData<Upload>({upload_name: '*'})
