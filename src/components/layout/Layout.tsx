import React from 'react'

import {MSectionResponse} from '../../models/responseModels'
import {ValueType} from '../values/utils'
import CardItem from './CardItem'
import ContainerItem from './ContainerItem'
import DividerItem from './DividerItem'
import FieldItem from './FieldItem'
import {LayoutItem} from './Item'
import QuantityItem from './QuantityItem'
import RichTextItem from './RichTextItem'
import SubSectionItem from './SubSectionItem'
import TextItem from './TextItem'
import {layoutContext} from './useLayoutData'

const components = {
  text: TextItem,
  container: ContainerItem,
  card: CardItem,
  field: FieldItem,
  divider: DividerItem,
  quantity: QuantityItem,
  richText: RichTextItem,
  subSection: SubSectionItem,
}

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

function createLayoutItem(
  element: LayoutItem,
  data?: MSectionResponse,
  loading?: boolean,
) {
  const result = React.createElement(components[element.type], {element})
  if (data) {
    return React.createElement(
      layoutContext.Provider,
      {
        value: {
          data,
          loading: loading ?? false,
          value: (property: string) => getPropertyValue(property, data),
        },
      },
      result,
    )
  } else {
    return result
  }
}

export type LayoutProps = {
  /**
   * The root element of the layout to render.
   */
  element: LayoutItem

  /**
   * The optional data that might be used by some elements of the layout.
   */
  data?: MSectionResponse
}

/**
 * Renders the given data with the layout given by its root element.
 */
export function Layout({
  element,
  data,
  loading,
}: {
  element: LayoutItem
  data?: MSectionResponse
  loading?: boolean
}) {
  return createLayoutItem(element, data, loading)
}
