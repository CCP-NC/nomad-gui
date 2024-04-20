import React from 'react'

import {MSectionRequest} from '../../models/requestModels'
import {MSectionResponse} from '../../models/responseModels'
import {LayoutItem} from './Item'
import {AbstractQuantity} from './QuantityItem'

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
    if (!element.repeats) {
      // TODO pagination?
      addRequest({'*': subSectionRequest}, element.subSection, request)
    } else {
      addRequest(subSectionRequest, element.subSection, request)
    }
  }
}

type LayoutContextValue<T> = {
  data: MSectionResponse
  loading: boolean
  value: (property: string) => T | undefined
}

export const layoutContext = React.createContext<LayoutContextValue<unknown>>({
  data: {},
  loading: true,
  value: () => undefined,
})

/**
 * A hook that provides access to the layout data and a function to get a value
 * for quantities and sub sections.
 */
export function useLayoutData<T>(): LayoutContextValue<T> {
  return React.useContext(layoutContext) as LayoutContextValue<T>
}
