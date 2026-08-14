import {usePrefetchQuery} from '@tanstack/react-query'

import {getStructureArchiveOptions} from '../../api/queries'
import useApi from '../../api/useApi'

type StructureArchivePrefetchProps = {
  sourceEntryId: string
  atomsRef: string
}

/** Starts the shared structure query without affecting layout or loading UI. */
export default function StructureArchivePrefetch({
  sourceEntryId,
  atomsRef,
}: StructureArchivePrefetchProps) {
  const api = useApi()
  usePrefetchQuery(getStructureArchiveOptions(api, sourceEntryId, atomsRef))
  return null
}
