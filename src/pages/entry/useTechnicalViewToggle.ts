import {useSyncExternalStore} from 'react'

import {useUserStorage} from '../../components/userStorage/useUserStorage'

// Without user storage, the toggle is shared by all components in memory, e.g.
// the archive tree and the section next to it.
let technicalViewLocal = false
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getTechnicalViewLocal() {
  return technicalViewLocal
}

function toggleTechnicalViewLocal() {
  technicalViewLocal = !technicalViewLocal
  listeners.forEach((listener) => listener())
}

export default function useTechnicalViewToggle() {
  const localTechnicalView = useSyncExternalStore(
    subscribe,
    getTechnicalViewLocal,
  )
  const [
    technicalViewPreference,
    setTechnicalViewPreference,
    ,
    storageEnabled,
  ] = useUserStorage<boolean>('entry.archive.technicalView')
  const technicalView = storageEnabled
    ? (technicalViewPreference ?? false)
    : localTechnicalView
  const onTechnicalViewToggle = () => {
    return storageEnabled
      ? setTechnicalViewPreference((value) => !value)
      : toggleTechnicalViewLocal()
  }

  return {technicalView, onTechnicalViewToggle}
}
