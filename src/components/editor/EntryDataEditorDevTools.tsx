import {TextField} from '@mui/material'
import React, {RefObject, useCallback, useRef, useState} from 'react'

import useArchive from '../archive/useArchive'
import DevTool from '../devTools/DevTool'
import DevToolsJsonViewer from '../devTools/DevToolsJsonViewer'
import {LayoutItem} from '../layout/Layout'

function LayoutEditor({
  layoutRef,
  onLayoutChange,
}: {layoutRef: RefObject<LayoutItem | undefined>} & Pick<
  EntryDataEditorDevToolsProps,
  'onLayoutChange'
>) {
  const [editedLayout, setEditedLayout] = useState<string | undefined>(
    undefined,
  )

  const handleLayoutChange = useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      setEditedLayout(event.target.value)
      try {
        const newLayout = JSON.parse(event.target.value)
        onLayoutChange?.(newLayout)
        // eslint-disable-next-line no-empty
      } catch (e) {}
    },
    [setEditedLayout, onLayoutChange],
  )

  return (
    <TextField
      hiddenLabel
      variant='filled'
      multiline
      fullWidth
      value={editedLayout || JSON.stringify(layoutRef.current, null, 2)}
      onChange={handleLayoutChange}
    />
  )
}

export type EntryDataEditorDevToolsProps = {
  layout: LayoutItem
  onLayoutChange?: (layout: LayoutItem) => void
}

export default function EntryDataEditorDevTools({
  onLayoutChange,
  layout,
}: EntryDataEditorDevToolsProps) {
  const archive = useArchive()
  const layoutRef = useRef(layout)
  return (
    <>
      <DevTool toolKey='layout'>
        <DevToolsJsonViewer value={layout} />
      </DevTool>
      <DevTool toolKey='layout-editor'>
        <LayoutEditor layoutRef={layoutRef} onLayoutChange={onLayoutChange} />
      </DevTool>
      <DevTool toolKey='changes'>
        <DevToolsJsonViewer value={archive.changeStack} />
      </DevTool>
    </>
  )
}
