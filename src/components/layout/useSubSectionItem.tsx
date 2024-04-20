import React from 'react'

type SubSectionItemContextValue = {
  remove: () => void
}

export const subSectionItemContext =
  React.createContext<SubSectionItemContextValue | null>(null)

export default function useSubSectionItem(): Partial<SubSectionItemContextValue> {
  return React.useContext(subSectionItemContext) || {}
}
