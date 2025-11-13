import {useCallback, useEffect, useMemo, useState} from 'react'

import useApi from '../../hooks/useApi'
import {ENV} from '../../utils/env'

function toRelative(pathOrUrl: string): string {
  if (!/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  try {
    const u = new URL(pathOrUrl)
    const base = new URL(ENV.API_URL)
    if (u.origin === base.origin) {
      return u.pathname + u.search
    }
  } catch {
    return pathOrUrl
  }
  return pathOrUrl
}

function pathAfterRaw(pathname: string): string | undefined {
  const i = pathname.indexOf('/raw/')
  return i >= 0 ? pathname.slice(i + '/raw/'.length) : undefined
}

export type HDF5FileContent = {
  file: string
  projectId: string
  source?: string
}

export default function useHDF5FileContents({
  file,
  projectId,
  source,
}: HDF5FileContent) {
  const api = useApi()
  const file_source = source ?? 'raw'

  const [filepath, setFilepath] = useState<string>()
  const [loading, setLoading] = useState<boolean>(false)

  useEffect(() => {
    let aborted = false
    const controller = new AbortController()

    const run = async () => {
      if (!file) return
      setLoading(true)
      try {
        const normalized = toRelative(file)

        const text = await api?.get<string>(
          normalized,
          {responseType: 'text', signal: controller.signal},
          {noLoading: true},
        )

        if (file.includes('.yaml') || file.includes('.yml')) {
          const match = text?.match(/output:[ \t]*(.*nxs)/i)?.[1]
          if (!aborted && match) {
            setFilepath(match)
            return
          }
        }

        let pathname = normalized
        if (/^https?:\/\//i.test(normalized)) {
          try {
            pathname = new URL(normalized).pathname
          } catch {
            /* ignore */
          }
        }
        const after = pathAfterRaw(pathname)
        if (!aborted && after) {
          setFilepath(decodeURIComponent(after))
        }
      } catch (e) {
        if (!aborted) {
          // eslint-disable-next-line no-console
          console.error(e)
        }
      } finally {
        if (!aborted) setLoading(false)
      }
    }

    run()
    return () => {
      aborted = true
      controller.abort()
    }
  }, [api, file])

  const getExportURL = useCallback(
    async (
      format: string,
      dataset: {path: string},
      _selection?: string,
    ): Promise<File> => {
      void _selection
      if (!filepath || !projectId) {
        throw new Error('Filepath or project ID is missing.')
      }

      const queryParams = new URLSearchParams({
        file: filepath,
        upload_id: projectId,
        format,
        path: dataset.path,
        source: file_source,
      })

      const blob = await api?.get<Blob>(
        `/h5grove/data/?${queryParams.toString()}`,
        {responseType: 'blob'},
        {noLoading: true},
      )

      if (!blob) {
        throw new Error('Expected a Blob from /h5grove/data but got undefined.')
      }

      return new File([blob], `export.${format}`, {
        type: blob?.type || 'application/octet-stream',
      })
    },
    [api, filepath, projectId, file_source],
  )

  const exportConfig = useMemo(() => {
    if (!filepath || !projectId) return null
    return {
      params: {file: filepath, upload_id: projectId, source: file_source},
      url: '/h5grove',
    }
  }, [filepath, projectId, file_source])

  return {filepath, loading, getExportURL, exportConfig}
}
