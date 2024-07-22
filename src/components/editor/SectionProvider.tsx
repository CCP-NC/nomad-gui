import React, {PropsWithChildren} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import {Section} from '../../utils/metainfo'
import {sectionContext} from './useSection'

export type SectionProviderProps = {
  data: MSectionResponse
  loading: boolean
  containingQualifiedSubSection?: string
} & PropsWithChildren

export default function SectionProvider({
  data,
  loading,
  containingQualifiedSubSection,
  children,
}: SectionProviderProps) {
  return React.createElement(
    sectionContext.Provider,
    {
      value: {
        data,
        loading: loading ?? false,
        containingQualifiedSubSection,
        sectionDefinition: data.m_def as Section,
      },
    },
    children,
  )
}
