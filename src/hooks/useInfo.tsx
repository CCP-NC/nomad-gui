import {useEffect, useState} from 'react'

import {InfoModel} from '../models/infoModels'
import useApi from './useApi'

export type InfoHookResponse = {
  info?: InfoModel
  error?: string
}

export const useInfo = () => {
  const api = useApi()
  const [infoResponse, setInfoResponse] = useState<InfoHookResponse>(
    {} as InfoHookResponse,
  )

  useEffect(() => {
    if (!api) return

    api
      .get('info')
      .then((response: unknown) => {
        setInfoResponse({
          info: response as InfoModel,
          error: undefined,
        })
      })
      .catch((error) => {
        setInfoResponse({
          info: undefined,
          error: `Error in loading info data: ${error.message}`,
        })
      })
  }, [api])

  return infoResponse
}
