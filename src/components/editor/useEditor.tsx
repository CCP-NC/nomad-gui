import React from 'react'

import {MSectionRequest} from '../../models/requestModels'
import {LayoutItem} from '../layout/Item'
import {AbstractQuantity} from './QuantityEditor'

/**
 * Traverses the given layout spec element populates the given request object with
 * required request based on all the quantity and subsSection elements in the layout.
 * @param element The layout spec element
 * @param request The (empty) request object to populate
 */
export function calculateRequestFromLayout(
  element: LayoutItem,
  request: MSectionRequest,
) {
  function addRequest(
    request: unknown,
    property: string,
    parent: MSectionRequest,
  ) {
    let current = parent
    property.split('.').forEach((item, index, array) => {
      if (index === array.length - 1) {
        current[item] = request
      } else {
        if (current[item] === undefined) {
          current[item] = {} as MSectionRequest
        }
        current = current[item] as MSectionRequest
      }
    })
  }

  // TODO this should also get the schema to verify and layout against it
  // and to potentially get more information about the quantities and subSections,
  // e.g. if a subSection repeats.
  if ('children' in element) {
    for (const child of element.children) {
      calculateRequestFromLayout(child, request)
    }
  }
  if ((element as AbstractQuantity).quantity !== undefined) {
    addRequest('*', (element as AbstractQuantity).quantity, request)
  }
  if (element.type === 'subSection') {
    const subSectionRequest = {} as MSectionRequest
    calculateRequestFromLayout(element.layout, subSectionRequest)
    if (element.repeats) {
      // TODO pagination?
      addRequest({'*': subSectionRequest}, element.subSection, request)
    } else {
      addRequest(subSectionRequest, element.subSection, request)
    }
  }
}

export type Change<T> = {
  qualifiedProperty: string
  originalValue: T | undefined
  lastValue: T | undefined
  newValue: T | undefined
}

export type EditorContextValue = {
  submitChange: <T>(change: Change<T>) => void
  changes: Change<unknown>[]
  layout?: LayoutItem
}

export const editorContext = React.createContext<EditorContextValue>({
  submitChange: () => {},
  changes: [],
})

export default function useEditor() {
  const context = React.useContext(editorContext)
  return context
}
