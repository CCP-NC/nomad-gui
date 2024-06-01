import {Card as MUICard, RegularBreakpoints} from '@mui/material'
import Grid, {Grid2Props as GridProps} from '@mui/material/Unstable_Grid2'
import React, {PropsWithChildren} from 'react'
import {ErrorBoundary} from 'react-error-boundary'

import CustomComponentItem, {
  CustomComponent,
} from '../editor/CustomComponentItem'
import ImagePreviewItem, {ImagePreview} from '../editor/ImagePreviewItem'
import QuantityEditor from '../editor/QuantityEditor'
import {Quantity} from '../editor/QuantityEditor'
import RichTextEditor from '../editor/RichTextEditor'
import {RichText} from '../editor/RichTextEditor'
import SubSectionEditor from '../editor/SubSectionEditor'
import {SubSection} from '../editor/SubSectionEditor'
import CardItem from './CardItem'
import {Card} from './CardItem'
import ContainerItem from './ContainerItem'
import {Container} from './ContainerItem'
import DividerItem from './DividerItem'
import {Divider} from './DividerItem'
import FieldItem from './FieldItem'
import {Field} from './FieldItem'
import TextItem from './TextItem'
import {Text} from './TextItem'

const components = {
  text: TextItem,
  container: ContainerItem,
  card: CardItem,
  field: FieldItem,
  divider: DividerItem,
  quantity: QuantityEditor,
  custom: CustomComponentItem,
  richText: RichTextEditor,
  subSection: SubSectionEditor,
  imagePreview: ImagePreviewItem,
}

export type LayoutItem =
  | Text
  | Container
  | Card
  | Field
  | Divider
  | Quantity
  | CustomComponent
  | RichText
  | SubSection
  | ImagePreview

export type AbstractItem = {
  type: string
  grow?: boolean
} & RegularBreakpoints

export type AbstractContainer = AbstractItem & {
  children: LayoutItem[]
}

export function Item({
  layout,
  children,
  ...gridProps
}: {layout: LayoutItem} & GridProps & PropsWithChildren) {
  const breakpointProps = {
    xs: layout.xs || 12,
    sm: layout.sm,
    md: layout.md,
    lg: layout.lg,
    xl: layout.xl,
  }
  return (
    <Grid sx={{flexGrow: 1}} {...breakpointProps} {...gridProps}>
      {children}
    </Grid>
  )
}

function RenderedLayout({layout}: LayoutProps) {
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
}

/**
 * Renders the given data with the layout given by its root layout.
 */
export function Layout({layout}: LayoutProps) {
  return (
    <ErrorBoundary
      fallbackRender={({error, resetErrorBoundary}) => (
        <MUICard
          onClick={() => resetErrorBoundary()}
          sx={{borderColor: (theme) => theme.palette.error.main, padding: 1}}
        >
          {error.message}
        </MUICard>
      )}
    >
      <RenderedLayout layout={layout} />
    </ErrorBoundary>
  )
}
