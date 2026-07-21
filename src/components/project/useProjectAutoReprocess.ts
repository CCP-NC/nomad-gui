import {useUserStorage} from '../userStorage/useUserStorage'

const AUTO_REPROCESS_STORAGE_KEY = 'autoReprocessEnabled'

export function useProjectAutoReprocess() {
  const [enabled, setEnabled] = useUserStorage<boolean>(
    AUTO_REPROCESS_STORAGE_KEY,
  )

  return [enabled ?? true, setEnabled] as const
}
