import {useCallback, useState} from 'react'

import {useDeleteProject} from '../../api/mutations'
import useApi from '../../api/useApi'
import {EntryResponse} from '../../models/graphResponseModels'

export interface EntryReference {
  targetMainfile: string
  targetProjectId: string
  targetEntryId: string
}

export const useDeleteProjectWithReferenceCheck = (projectId: string) => {
  const api = useApi()
  const [entryReferences, setEntryReferences] = useState<EntryReference[]>([])
  const [brokenEntries, setBrokenEntries] = useState<EntryResponse[]>([])

  const checkReferences = useCallback(
    async (projectId: string) => {
      const results = (await api.post(`entries/query`, {
        owner: 'visible',
        query: {entry_references: {'target_upload_id:any': [projectId]}},
      })) as {data: EntryResponse[]} | undefined
      const data = results?.data || []
      if (data.length > 0) {
        const broken = data.filter(
          (entry: EntryResponse) => ![projectId].includes(entry.upload_id!),
        )
        setBrokenEntries(broken)
        //@ts-expect-error entry_references actually does exist in the response
        const allReferences = data.map((entry) => entry.entry_references).flat()
        const references = [
          ...new Map(
            allReferences.map((entry) => [entry.target_entry_id, entry]),
          ).values(),
        ]
        setEntryReferences(references)
      }
    },
    [api],
  )

  const mutation = useDeleteProject(projectId)

  return {
    ...mutation,
    entryReferences,
    brokenEntries,
    checkReferences,
  }
}
