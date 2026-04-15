import {useRouterState} from '@tanstack/react-router'
import {useContext} from 'react'
import {useAtom, useSetAtom} from 'jotai'

import {Api, ApiContext, isApiLoadingState} from './ApiContext'

export type {ProgressEvent} from './ApiContext'

export default function useApi(): Api {
  return useContext(ApiContext)!
}

export function useSetIsApiLoading() {
  return useSetAtom(isApiLoadingState)
}

export function useIsApiLoading() {
  const [isApiLoading, setIsApiLoading] = useAtom(isApiLoadingState)
  const isRouterLoading = useRouterState({select: (s) => s.isLoading})

  return [isApiLoading || isRouterLoading, setIsApiLoading] as const
}
