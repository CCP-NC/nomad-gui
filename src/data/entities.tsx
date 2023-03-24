import {useMemo} from 'react'
import {useRouteData} from './data'
import {Filter, JSONObject} from './utils'

export interface Entity {
  createFilter(filter: Filter, params: object): Filter
  getData(data: JSONObject | null, params: object): JSONObject | null
}

export const EntryEntity: Entity = {
  createFilter: (filter, params: {uploadId?: string; entryId?: string}) => {
    const {uploadId, entryId} = params
    if (!entryId) {
      throw Error('Entry requires entryId')
    }
    const entriesFilter = {
      entries: {
        [entryId]: filter,
      },
    }
    if (uploadId) {
      return {
        uploads: {
          [uploadId]: entriesFilter,
        },
      }
    }
    return entriesFilter
  },
  getData: (
    data,
    params: {uploadId?: string; entryId?: string},
  ): EntryData | null => {
    if (!data) {
      return data
    }
    const {uploadId, entryId} = params
    if (uploadId && data.uploads) {
      data = (data.uploads as JSONObject)[uploadId] as JSONObject
    }

    if (entryId && data.entries) {
      data = (data.entries as JSONObject)[entryId] as JSONObject
    }

    return data as EntryData
  },
}

export const UploadEntity: Entity = {
  createFilter: (filter, params: {uploadId?: string}) => {
    const {uploadId} = params
    if (!uploadId) {
      throw Error('Upload requires uploadId')
    }
    return {
      uploads: {[uploadId]: filter},
    }
  },
  getData: (data, params: {uploadId?: string}): UploadData | null => {
    if (!data) {
      return data
    }
    const {uploadId} = params
    if (uploadId && data.uploads) {
      data = (data.uploads as JSONObject)[uploadId] as JSONObject
    }

    return data as UploadData
  },
}

interface UploadData extends JSONObject {
  upload_name: string
  upload_id: string
  entries: {[key: string]: EntryData}
}

interface EntryData extends JSONObject {
  entry_name: string
  entry_id: string
}

export function useUpload(filter?: Filter): UploadData | null {
  const combinedFilter = useMemo(() => {
    return {
      upload_id: '*',
      upload_name: '*',
      ...filter,
    }
  }, [filter])
  const [data] = useRouteData(UploadEntity, combinedFilter)
  return data as UploadData | null
}

export function useEntry(filter?: Filter): EntryData | null {
  const combinedFilter = useMemo(() => {
    return {
      entry_id: '*',
      entry_name: '*',
      ...filter,
    }
  }, [filter])
  const [data] = useRouteData(EntryEntity, combinedFilter)
  return data as EntryData | null
}
