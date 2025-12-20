import {useCallback} from 'react'

import {useReload} from '../components/routing/useReload'
import useApi, {ProgressEvent} from './useApi'

export default function useFileUpload(
  projectPath: string,
  setProgress: (progress: number | null) => void,
) {
  const api = useApi()
  const reload = useReload()

  const handleFileUpload = useCallback(
    async (files: FileList | File[] | null) => {
      if (!api) throw Error('API not available for file upload.')
      if (!files) throw Error('No files found for file upload.')

      const formData = new FormData()
      Array.from(files).forEach((file) => {
        if (file.webkitRelativePath.includes('/'))
          throw Error('Uploading directories is not allowed.')
        formData.append('file', file)
      })

      setProgress(0)
      try {
        await api.put(projectPath, formData, {
          onUploadProgress: (progressEvent: ProgressEvent) => {
            if (!progressEvent.total) return
            setProgress((progressEvent.loaded * 100) / progressEvent.total)
          },
        })
        setProgress(100)
        reload()
      } finally {
        setProgress(null)
      }
    },
    [api, reload, setProgress, projectPath],
  )

  return {handleFileUpload}
}
