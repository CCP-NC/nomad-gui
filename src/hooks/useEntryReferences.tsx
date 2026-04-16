import {useEffect, useState} from 'react'

import useApi from '../api/useApi'

type BrokenEntry = {
  mainfile: string
  upload_id: string
  upload_name: string
  main_author: {
    user_id: string
    name: string
  }
}
export interface Pagination {
  page_size: number
  order_by: string
  order: string
  total: number
}
export interface ReferencesResponse {
  owner: string
  query: unknown
  pagination: Pagination
  required: unknown
  data: BrokenEntry[]
}
/*
 * Hook to fetch entries that reference the given entry IDs. Expect a list
 * of entry ids. If the list is empty it will return an empty list.
 */
const useEntryReferences = (entryIds: string[]) => {
  'use no memo'

  const [references, setReferences] = useState<BrokenEntry[]>([])
  const [stableEntryIds, setStableEntryIds] = useState<string[]>([])
  const api = useApi()
  useEffect(() => {
    // Only update stableEntryIds if the contents of entryIds actually changed
    const isSameArray =
      stableEntryIds.length === entryIds.length &&
      stableEntryIds.every((id, index) => id === entryIds[index])

    if (!isSameArray) {
      setStableEntryIds(entryIds)
    }
  }, [entryIds, stableEntryIds])

  useEffect(() => {
    const fetchReferences = async () => {
      const res = (await api?.query(
        'entries',
        {
          owner: 'visible',
          query: {
            entry_references: {
              'target_entry_id:any': stableEntryIds,
            },
          },
          required: {
            include: ['mainfile', 'upload_id', 'upload_name', 'main_author'],
          },
        },
        {returnRequest: false},
      )) as ReferencesResponse
      setReferences(res.data)
    }
    if (stableEntryIds.length > 0) {
      fetchReferences()
    } else if (references.length > 0) {
      setReferences([])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stableEntryIds])
  return references
}

export default useEntryReferences
