import {useCallback, useEffect, useMemo, useState} from 'react'

import useApi from '../../hooks/useApi'
import useAuth from '../../hooks/useAuth'
import {getHeaders} from '../../hooks/utils'
import {ENV} from '../../utils/env'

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
  const {user} = useAuth()
  const file_source = source ?? 'raw'

  const [filepath, setFilepath] = useState<string>()
  const [loading, setLoading] = useState<boolean>(false)

  useEffect(() => {
    let aborted = false

    const run = async () => {
      if (!file) {
        if (!aborted) {
          setFilepath(undefined)
          setLoading(false)
        }
        return
      }

      const isYaml = file.includes('.yaml') || file.includes('.yml')

      if (isYaml && api) {
        setLoading(true)
        try {
          const text = await api.get<string>(
            file,
            {responseType: 'text'},
            {noLoading: true},
          )

          if (aborted) return

          const match = text?.match(/output:[ \t]*(.*nxs)/i)?.[1]
          if (match) {
            setFilepath(match)
            return
          }
        } catch (error) {
          if (!aborted) {
            // eslint-disable-next-line no-console
            console.error('Error loading YAML HDF5 pointer file:', error)
          }
        } finally {
          if (!aborted) {
            setLoading(false)
          }
        }
      }

      if (!aborted && file) {
        const fname = file.split('raw/').at(-1) || file
        setFilepath(fname)
      }
    }

    run()

    return () => {
      aborted = true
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

      const params = {
        file: filepath,
        upload_id: projectId,
        format,
        path: dataset.path,
        source: file_source,
      }

      const blob = await api?.get<Blob>(
        `${ENV.H5GROVE_URL.replace(/\/+$/, '')}/data/`,
        {responseType: 'blob', params},
        {noLoading: true},
      )

      if (!blob) {
        throw new Error('Expected a Blob from H5GROVE /data but got undefined.')
      }

      return new File([blob], `export.${format}`, {
        type: blob.type || 'application/octet-stream',
      })
    },
    [api, filepath, projectId, file_source],
  )

  const exportConfig = useMemo(() => {
    if (!filepath || !projectId) return null

    return {
      url: ENV.H5GROVE_URL,
      params: {file: filepath, upload_id: projectId, source: file_source},
      headers: getHeaders(user, null),
    }
  }, [filepath, projectId, file_source, user])

  return {filepath, loading, getExportURL, exportConfig}
}
