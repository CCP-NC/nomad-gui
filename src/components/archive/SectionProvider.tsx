import {PropsWithChildren} from 'react'

import {subSectionContext} from './useSubSectionPath'

export default function SectionProvider({
  path: path,
  children,
}: {path: string} & PropsWithChildren) {
  return (
    <subSectionContext.Provider value={{path}}>
      {children}
    </subSectionContext.Provider>
  )
}
