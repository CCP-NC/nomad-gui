import React from 'react'

import {MSectionResponse} from '../../models/responseModels'
import QuantityEditor from '../editor/QuantityEditor'
import RichTextEditor from '../editor/RichTextEditor'
import SubSectionEditor from '../editor/SubSectionEditor'
import CardItem from './CardItem'
import ContainerItem from './ContainerItem'
import DividerItem from './DividerItem'
import FieldItem from './FieldItem'
import {LayoutItem} from './Item'
import TextItem from './TextItem'

const components = {
  text: TextItem,
  container: ContainerItem,
  card: CardItem,
  field: FieldItem,
  divider: DividerItem,
  quantity: QuantityEditor,
  richText: RichTextEditor,
  subSection: SubSectionEditor,
}

function createLayoutItem(layout: LayoutItem) {
  const type = layout.type
  const component = components[type]
  return React.createElement(component, {layout})
}

export type LayoutProps = {
  /**
   * The root layout of the layout to render.
   */
  layout: LayoutItem

  /**
   * The optional data that might be used by some elements of the layout.
   */
  data?: MSectionResponse
}

/**
 * Renders the given data with the layout given by its root layout.
 */
export function Layout({layout}: {layout: LayoutItem}) {
  return createLayoutItem(layout)
}
