import _ from 'lodash'
import React from 'react'

import {MSectionRequest} from '../../models/requestModels'
import {mDefRquest} from '../../pages/entry/entryRoute'
import {assert} from '../../utils/utils'
import {LayoutItem} from '../layout/Layout'

export const defaultSubSectionRequest = {
  m_request: {
    directive: 'plain',
    include_definition: 'both',
  },
  m_def: mDefRquest,
} as MSectionRequest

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
  Object.assign(request, defaultSubSectionRequest)

  function addRequest(
    request: unknown,
    property: string,
    parent: MSectionRequest,
  ) {
    let current = parent
    assert(property !== undefined, 'Property layout without "property" key.')
    property.split('.').forEach((item, index, array) => {
      if (index === array.length - 1) {
        assert(
          current[item] === undefined || _.isEqual(current[item], request),
          'Two conflicting layout data requests for the same property.',
        )
        current[item] = request
      } else {
        if (current[item] === undefined) {
          current[item] = {...defaultSubSectionRequest} as MSectionRequest
        }
        current = current[item] as MSectionRequest
      }
    })
  }

  if ('children' in element) {
    for (const child of element.children) {
      calculateRequestFromLayout(child, request)
    }
  }

  if (
    element.type === 'quantity' ||
    element.type === 'richText' ||
    element.type === 'imagePreview'
  ) {
    assert(!!element.property, 'Property layout items must define a property')
    addRequest('*', element.property, request)
  }

  if (element.type === 'subSection') {
    const subSectionRequest = {
      ...defaultSubSectionRequest,
    } as MSectionRequest
    calculateRequestFromLayout(element.layout, subSectionRequest)
    addRequest(subSectionRequest, element.property, request)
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
}

export const editorContext = React.createContext<EditorContextValue>({
  submitChange: () => {},
  changes: [],
})

export default function useEditor() {
  const context = React.useContext(editorContext)
  return context
}
