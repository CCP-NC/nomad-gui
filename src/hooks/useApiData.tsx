import {useContext} from 'react'

import {ApiData, ApiDataContext} from './ApiDataContext'

export default function useApiData(): ApiData | null {
  return useContext(ApiDataContext)
}
