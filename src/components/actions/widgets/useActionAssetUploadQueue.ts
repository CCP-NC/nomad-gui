import {useState} from 'react'

import {ActionAssetRef} from '../../../hooks/useActions'

export type ActionAssetUploadQueue = {
  inFlightCount: number
  isUploading: boolean
  assetRefs: Record<string, ActionAssetRef>
  setAssetRef: (fieldPathKey: string, ref: ActionAssetRef) => void
  clearAssetRef: (fieldPathKey: string) => void
  startUpload: () => void
  finishUpload: () => void
}

export default function useActionAssetUploadQueue(): ActionAssetUploadQueue {
  const [inFlightCount, setInFlightCount] = useState(0)
  const [assetRefs, setAssetRefs] = useState<Record<string, ActionAssetRef>>({})

  const setAssetRef = (fieldPathKey: string, ref: ActionAssetRef) => {
    setAssetRefs((prev) => ({...prev, [fieldPathKey]: ref}))
  }

  const clearAssetRef = (fieldPathKey: string) => {
    setAssetRefs((prev) => {
      if (!(fieldPathKey in prev)) return prev
      const next = {...prev}
      delete next[fieldPathKey]
      return next
    })
  }

  const startUpload = () => {
    setInFlightCount((count) => count + 1)
  }

  const finishUpload = () => {
    setInFlightCount((count) => (count > 0 ? count - 1 : 0))
  }

  return {
    inFlightCount,
    isUploading: inFlightCount > 0,
    assetRefs,
    setAssetRef,
    clearAssetRef,
    startUpload,
    finishUpload,
  }
}
