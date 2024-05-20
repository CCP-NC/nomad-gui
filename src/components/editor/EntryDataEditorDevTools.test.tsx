import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {renderDevTools} from '../devTools/DevTools.test'
import {LayoutItem} from '../layout/Layout'
import EntryDataEditorDevTools from './EntryDataEditorDevTools'
import * as useEditor from './useEditor'

async function renderEditorDevTools({
  activeToolKey = 'changes',
  onLayoutChange,
}: {
  activeToolKey?: string
  onLayoutChange?: (layout: LayoutItem) => void
}) {
  vi.spyOn(useEditor, 'default').mockReturnValue({
    changes: [
      {
        qualifiedProperty: 'test-qualified-property',
        originalValue: 'test-original-value',
        lastValue: 'test-last-value',
        newValue: 'test-new-value',
      },
    ],
    submitChange: () => {},
  })
  return await renderDevTools({
    tools: (
      <EntryDataEditorDevTools
        onLayoutChange={onLayoutChange}
        layout={{type: 'text', content: 'test-content'}}
      />
    ),
    activeToolKey,
  })
}

describe('EntryDataEditorDevTools', () => {
  it('renders changes', async () => {
    await renderEditorDevTools({activeToolKey: 'changes'})
    await userEvent.click(screen.getByText(/0/))
    expect(screen.getByText(/test-qualified-property/)).toBeInTheDocument()
  })
  it('renders layout', async () => {
    await renderEditorDevTools({activeToolKey: 'layout'})
    expect(screen.getByText(/test-content/)).toBeInTheDocument()
  })
  it('handles layout changes', async () => {
    const onLayoutChange = vi.fn()
    await renderEditorDevTools({activeToolKey: 'layout-editor', onLayoutChange})
    const textBox = screen.getByRole('textbox')
    await userEvent.type(
      textBox,
      '{Control>}A{/Control}{{"type":"text","content":"changed-content"}',
    )
    expect(onLayoutChange).toHaveBeenCalledWith({
      type: 'text',
      content: 'changed-content',
    })
  })
})
