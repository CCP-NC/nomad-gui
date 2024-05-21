import React, {ReactNode, useCallback, useMemo, useState} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import {assert} from '../../utils/utils'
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
      throw new Error(`the property ${property} does not exist`)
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

export function usePropertyConditional<T>(property: string | undefined) {
  const {submitChange} = useEditor()
  const {data, loading, containingQualifiedSubSection} = useSection()
  const [editedValue, setEditedValue] = useState<T | undefined | null>(
    undefined,
  )
  const originalValue = useMemo(() => {
    if (loading) {
      return undefined
    }
    if (property === undefined) {
      return undefined
    }
    return getPropertyValue(property, data) as T
  }, [data, property, loading])
  const qualifiedProperty = useMemo(
    () =>
      property && containingQualifiedSubSection
        ? `${containingQualifiedSubSection}.${property}`
        : property,
    [containingQualifiedSubSection, property],
  )

  const handleChangedValue = useCallback(
    (value: T | undefined | null) => {
      assert(
        qualifiedProperty !== undefined,
        'Cannot use editable value without a property.',
      )
      setEditedValue(value || null)
      submitChange({
        qualifiedProperty,
        originalValue,
        lastValue: editedValue,
        newValue: value || undefined,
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

export function useProperty<T>(property: string) {
  return usePropertyConditional<T>(property)
}

/**
 * A hook that provides access to the layout data and a function to get a value
 * for quantities and sub sections.
 */
export default function useSection(): SectionContextValue {
  return React.useContext(sectionContext) as SectionContextValue
}
