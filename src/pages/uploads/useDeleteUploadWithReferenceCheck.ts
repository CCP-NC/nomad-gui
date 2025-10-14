import {useMutation} from '@tanstack/react-query'
import {useCallback, useState} from 'react'

import useRoute from '../../components/routing/useRoute'
import useApi from '../../hooks/useApi'
import {EntryResponse} from '../../models/graphResponseModels'

export interface EntryReference {
  target_mainfile: string
  target_upload_id: string
  target_entry_id: string
}

export const useDeleteUploadWithReferenceCheck = () => {
  const api = useApi()
  const {reload} = useRoute()
  const [entryReferences, setEntryReferences] = useState<EntryReference[]>([])
  const [brokenEntries, setBrokenEntries] = useState<EntryResponse[]>([])

  const checkReferences = useCallback(
    async (uploadId: string) => {
      const results = (await api?.post(`entries/query`, {
        owner: 'visible',
        query: {entry_references: {'target_upload_id:any': [uploadId]}},
      })) as {data: EntryResponse[]} | undefined
      const data = results?.data || []
      if (data.length > 0) {
        const broken = data.filter(
          (entry: EntryResponse) => ![uploadId].includes(entry.upload_id!),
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

  const mutation = useMutation({
    mutationFn: async (uploadId: string) => {
      return api?.delete(`uploads/${uploadId}`)
    },
    onSuccess: () => {
      reload()
    },
  })

  return {
    ...mutation,
    entryReferences,
    brokenEntries,
    checkReferences,
  }
}
