import React, {useCallback, useMemo, useState} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import {Section} from '../../utils/metainfo'
import {assert} from '../../utils/utils'
import useEditor from './useEditor'

/**
 * Gets a property value from the given section data and a qualified
 * property name.
 *
 * @param property The name of the property, can be nested with dots.
 * @param data The section
 * @returns An object with `value`, `section`, `propertyDefinition`.
 */
function getPropertyValue(property: string, data: MSectionResponse) {
  let current = data
  assert(property !== undefined, 'Property layout without "property" key.')
  const path = property.split('.')
  for (const [index, item] of path.entries()) {
    if (current === undefined) {
      break
    }
    if (index === path.length - 1) {
      return {
        value: current[item],
        section: current,
        propertyDefinition: (current.m_def as Section)?.all_properties[item],
      }
    } else {
      current = current[item] as MSectionResponse
    }
  }
  throw new Error(`the property ${property} does not exist`)
}

type SectionContextValue = {
  data: MSectionResponse
  loading: boolean
  containingQualifiedSubSection?: string
  sectionDefinition: Section
}

export const sectionContext = React.createContext<SectionContextValue>({
  data: {},
  loading: true,
  sectionDefinition: {} as Section,
})

export function useProperty<T>(property: string) {
  const {submitChange} = useEditor()
  const {data, loading, containingQualifiedSubSection} = useSection()
  const [editedValue, setEditedValue] = useState<T | undefined | null>(
    undefined,
  )

  const {value: originalValue, propertyDefinition} = useMemo(() => {
    if (loading) {
      return {} as ReturnType<typeof getPropertyValue>
    }
    return getPropertyValue(property, data)
  }, [data, property, loading])

  const qualifiedProperty = useMemo(
    () =>
      containingQualifiedSubSection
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
    value = originalValue as T | undefined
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
    propertyDefinition,
  }
}

/**
 * A hook that provides access to the layout data and a function to get a value
 * for quantities and sub sections.
 */
export default function useSection(): SectionContextValue {
  return React.useContext(sectionContext) as SectionContextValue
}
