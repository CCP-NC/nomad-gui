import {useCallback, useEffect, useMemo, useState} from 'react'

import useAuth from '../../hooks/useAuth'
import {ENV} from '../../utils/env'
import useFileContents from './useFileContents'

export type HDF5FileContent = {
  filename: string
  upload_id: string
  source?: string
}

export default function useHDF5FileContents({
  filename,
  upload_id,
  source,
}: HDF5FileContent) {
  const {user} = useAuth()
  const file_source = source ? source : 'raw'
  const headers = useMemo(
    () =>
      user?.access_token
        ? {
            Authorization: `Bearer ${user.access_token}`,
          }
        : undefined,

    [user],
  )

  const filePath =
    filename && upload_id
      ? `${ENV.API_URL}/uploads/${upload_id}/raw/${filename}`
      : null

  const [filepath, setFilepath] = useState<string>()

  const {data: fileContents, loading} = useFileContents(filePath || '')

  useEffect(() => {
    if (
      fileContents &&
      (filename.includes('.yaml') || filename.includes('.yml'))
    ) {
      const fname = fileContents.match(/output:[ \t]*(.*nxs)/i)?.[1]
      if (fname) {
        setFilepath(fname)
      }
    } else if (filename && !loading) {
      setFilepath(filename)
    }
  }, [fileContents, filename, loading])

  const getExportURL = useCallback(
    async (
      format: string,
      dataset: {path: string},
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      _selection?: string,
    ): Promise<File> => {
      if (!filepath || !upload_id) {
        throw new Error('Filepath or upload ID is missing.')
      }

      const queryParams = new URLSearchParams({
        file: filepath,
        upload_id,
        format,
        path: dataset.path,
        source: file_source,
      })

      try {
        const response = await fetch(
          `${ENV.H5GROVE_URL}/data/?${queryParams.toString()}`,
          {
            method: 'GET',
            headers,
          },
        )

        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.statusText}`)
        }

        const responseData = await response.blob()
        const file = new File([responseData], `export.${format}`, {
          type: responseData.type,
        })
        return file
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Error fetching export URL:', error)
        throw error
      }
    },
    [filepath, upload_id, headers, file_source],
  )

  const exportConfig = useMemo(() => {
    if (!filepath || !upload_id) {
      return null
    }
    const url = ENV.H5GROVE_URL
    const config = {
      headers,
      params: {file: filepath, upload_id, source: file_source},
      url,
    }
    return config
  }, [filepath, upload_id, headers, file_source])

  return {filepath, loading, getExportURL, exportConfig}
}
