import React from 'react'

type SubSectionContextValue = {
  remove: () => void
}

export const subSectionContext =
  React.createContext<SubSectionContextValue | null>(null)

export default function useSubSection(): Partial<SubSectionContextValue> {
  return React.useContext(subSectionContext) || {}
}
