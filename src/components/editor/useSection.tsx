import React, {ReactNode} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import {ValueType} from '../values/utils'

/**
 * Gets a property value from the given section data. The properties
 * can be nested with dots.
 *
 * @param property The name of the property, can be nested with dots.
 * @param data The section
 * @returns The value or undefined
 */
function getPropertyValue(
  property: string,
  data?: MSectionResponse,
): ValueType | undefined {
  let current = data
  let result
  const path = property.split('.')
  for (const [index, item] of path.entries()) {
    if (current === undefined) {
      return undefined
    }
    if (index === path.length - 1) {
      result = current[item] as ValueType
    } else {
      current = current[item] as MSectionResponse
    }
  }
  return result
}

type SectionContextValue<T> = {
  data: MSectionResponse
  loading: boolean
  value: (property: string) => T | undefined
}

const sectionContext = React.createContext<SectionContextValue<unknown>>({
  data: {},
  loading: true,
  value: () => undefined,
})

export function createSectionContext(
  data: MSectionResponse,
  loading: boolean,
  children: ReactNode,
) {
  return React.createElement(
    sectionContext.Provider,
    {
      value: {
        data,
        loading: loading ?? false,
        value: (property: string) => getPropertyValue(property, data),
      },
    },
    children,
  )
}

/**
 * A hook that provides access to the layout data and a function to get a value
 * for quantities and sub sections.
 */
export default function useSection<T>(): SectionContextValue<T> {
  return React.useContext(sectionContext) as SectionContextValue<T>
}
