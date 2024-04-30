import React, {ReactNode, useCallback, useMemo, useState} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import {ValueType} from '../values/utils'
import useEditor from './useEditor'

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

type SectionContextValue = {
  data: MSectionResponse
  loading: boolean
  containingQualifiedSubSection?: string
}

const sectionContext = React.createContext<SectionContextValue>({
  data: {},
  loading: true,
})

export function createSectionContext(
  data: MSectionResponse,
  loading: boolean,
  children: ReactNode,
  containingQualifiedSubSection?: string,
) {
  return React.createElement(
    sectionContext.Provider,
    {
      value: {
        data,
        loading: loading ?? false,
        containingQualifiedSubSection,
      },
    },
    children,
  )
}

export function useProperty<T>(property: string) {
  const {submitChange} = useEditor()
  const {data, loading, containingQualifiedSubSection} = useSection()
  const [editedValue, setEditedValue] = useState<T | undefined | null>(
    undefined,
  )
  const originalValue = useMemo(
    () => getPropertyValue(property, data) as T,
    [data, property],
  )
  const qualifiedProperty = useMemo(
    () =>
      containingQualifiedSubSection
        ? `${containingQualifiedSubSection}.${property}`
        : property,
    [containingQualifiedSubSection, property],
  )

  const handleChangedValue = useCallback(
    (value: T | undefined | null) => {
      const newValue = value || undefined
      setEditedValue(newValue)
      submitChange({
        qualifiedProperty,
        originalValue,
        lastValue: editedValue,
        newValue,
      })
    },
    [
      setEditedValue,
      editedValue,
      submitChange,
      originalValue,
      qualifiedProperty,
    ],
  )

  let value: T | undefined
  if (editedValue === undefined) {
    value = originalValue
  } else {
    value = editedValue || undefined
  }

  return {
    loading,
    value,
    onChange: (value: T | undefined) => {
      if (value === undefined) {
        handleChangedValue(null)
      } else {
        handleChangedValue(value)
      }
    },
    qualifiedProperty,
  }
}

/**
 * A hook that provides access to the layout data and a function to get a value
 * for quantities and sub sections.
 */
export default function useSection(): SectionContextValue {
  return React.useContext(sectionContext) as SectionContextValue
}
