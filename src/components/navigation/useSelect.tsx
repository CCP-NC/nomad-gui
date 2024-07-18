import React from 'react'

import {PageProps} from '../page/Page'

export type Entity = 'file' | 'directory' | 'section'

export type SelectOptions = {
  entity?: Entity
}

export type SelectContextValue = {
  isPage: boolean
  isSelect: boolean
  pageVariant: PageProps['variant']
} & SelectOptions

export function createSelectContextValue(
  options: SelectOptions,
): SelectContextValue {
  const isPage = options.entity === undefined
  return {
    isPage,
    isSelect: !isPage,
    pageVariant: isPage ? 'page' : 'dialog',
    ...options,
  }
}

const emptySelectContextValue = createSelectContextValue({})

export const selectContext = React.createContext<SelectContextValue>(
  emptySelectContextValue,
)

export default function useSelect() {
  return React.useContext(selectContext)
}
