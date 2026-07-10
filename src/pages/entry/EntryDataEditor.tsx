import {useCallback, useMemo, useState} from 'react'

import {Layout, LayoutItem} from '../../components/layout/Layout'
import withErrorBoundary from '../../components/misc/withErrorBoundary'
import EditorDevTools from './EntryDataEditorDevTools'

export type EntryDataEditorProps = {
  layout: LayoutItem
  loading: boolean
  writable?: boolean
  technicalView?: boolean
}

type TechnicalLayoutItem = LayoutItem & {
  property?: string
  technicalView?: boolean
  children?: LayoutItem[]
  collapsedChildren?: LayoutItem[]
  columns?: LayoutItem[]
}

function applyTechnicalView(
  layout: LayoutItem,
  technicalView: boolean,
): LayoutItem {
  const item = layout as TechnicalLayoutItem
  const next: TechnicalLayoutItem = {...item}

  // Apply technicalView to all items, not just those with property
  next.technicalView = technicalView

  if (item.children) {
    next.children = item.children.map((child) =>
      applyTechnicalView(child, technicalView),
    )
  }
  if (item.collapsedChildren) {
    next.collapsedChildren = item.collapsedChildren.map((child) =>
      applyTechnicalView(child, technicalView),
    )
  }
  if (item.columns) {
    next.columns = item.columns.map((column) =>
      applyTechnicalView(column, technicalView),
    )
  }

  return next as LayoutItem
}

/**
 * Provides an editor (this can also be a read only "editor") for the data
 * of the current entry (depends on route) based on a given `layout`.
 */
const EntryDataEditor = withErrorBoundary(
  function Editor({
    layout,
    loading,
    writable = true,
    technicalView = false,
  }: EntryDataEditorProps) {
    const [editedLayout, setEditedLayout] = useState<LayoutItem | undefined>(
      undefined,
    )
    const layoutWithTechnicalView = useMemo(
      () => applyTechnicalView(editedLayout || layout, technicalView),
      [editedLayout, layout, technicalView],
    )

    const handleLayoutChange = useCallback(
      (layout: LayoutItem) => {
        setEditedLayout(layout)
      },
      [setEditedLayout],
    )

    return (
      <>
        <EditorDevTools onLayoutChange={handleLayoutChange} layout={layout} />
        <Layout
          layout={layoutWithTechnicalView}
          loading={loading}
          writable={writable}
        />
      </>
    )
  },
  {message: 'Error in EntryDataEditor'},
)

export default EntryDataEditor
