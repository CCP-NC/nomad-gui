import {useRouterState} from '@tanstack/react-router'
import {useContext} from 'react'
import {useRecoilState, useSetRecoilState} from 'recoil'

import {Api, ApiContext, isApiLoadingState} from './ApiContext'

export type {ProgressEvent} from './ApiContext'

export default function useApi(): Api | undefined {
  return useContext(ApiContext)
}

export function useSetIsApiLoading() {
  return useSetRecoilState(isApiLoadingState)
}

export function useIsApiLoading() {
  const [isApiLoading, setIsApiLoading] = useRecoilState(isApiLoadingState)
  const isRouterLoading = useRouterState({select: (s) => s.isLoading})

  return [isApiLoading || isRouterLoading, setIsApiLoading] as const
}
