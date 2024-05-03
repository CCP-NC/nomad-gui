import {Card} from '@mui/material'
import React from 'react'
import {ErrorBoundary} from 'react-error-boundary'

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
  if (!component) {
    throw new Error(`Unknown layout type: ${type}`)
  }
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
  return (
    <ErrorBoundary
      fallbackRender={({error, resetErrorBoundary}) => (
        <Card
          onClick={() => resetErrorBoundary()}
          sx={{borderColor: (theme) => theme.palette.error.main, padding: 1}}
        >
          {error.message}
        </Card>
      )}
    >
      {createLayoutItem(layout)}
    </ErrorBoundary>
  )
}
