import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {ACTIONS, registerAction, useActionHotkeys} from './index'

function TestHotkeysComponent({
  onSave,
  onUndo,
  saveEnabled = true,
}: {
  onSave: () => void
  onUndo: () => void
  saveEnabled?: boolean
}) {
  useActionHotkeys(ACTIONS.SAVE.id, () => onSave(), {enabled: saveEnabled})
  useActionHotkeys(ACTIONS.UNDO.id, () => onUndo())

  return (
    <div>
      <input data-testid='test-input' />
      <button data-testid='test-button'>Click me</button>
    </div>
  )
}

describe('useActionHotkeys', () => {
  it('triggers action callback when hotkey is pressed', () => {
    const handleSave = vi.fn()
    const handleUndo = vi.fn()

    render(<TestHotkeysComponent onSave={handleSave} onUndo={handleUndo} />)

    // Fire Mod+Z (ctrlKey in jsdom with code KeyZ) on document body
    fireEvent.keyDown(document.body, {
      key: 'z',
      code: 'KeyZ',
      ctrlKey: true,
    })
    expect(handleUndo).toHaveBeenCalledTimes(1)
  })

  it('triggers save action with form tags enabled even from within an input', () => {
    const handleSave = vi.fn()
    const handleUndo = vi.fn()

    render(<TestHotkeysComponent onSave={handleSave} onUndo={handleUndo} />)

    const input = screen.getByTestId('test-input')
    input.focus()

    // Fire Mod+S inside input
    fireEvent.keyDown(input, {
      key: 's',
      code: 'KeyS',
      ctrlKey: true,
    })
    expect(handleSave).toHaveBeenCalledTimes(1)
  })

  it('does not trigger undo action when inside a form input because enableOnFormTags is false by default', () => {
    const handleSave = vi.fn()
    const handleUndo = vi.fn()

    render(<TestHotkeysComponent onSave={handleSave} onUndo={handleUndo} />)

    const input = screen.getByTestId('test-input')
    input.focus()

    // Fire Mod+Z inside input
    fireEvent.keyDown(input, {
      key: 'z',
      code: 'KeyZ',
      ctrlKey: true,
    })
    // Undo should NOT fire because native input undo is preserved
    expect(handleUndo).not.toHaveBeenCalled()
  })

  it('respects the enabled option when false', () => {
    const handleSave = vi.fn()
    const handleUndo = vi.fn()

    render(
      <TestHotkeysComponent
        onSave={handleSave}
        onUndo={handleUndo}
        saveEnabled={false}
      />,
    )

    fireEvent.keyDown(document.body, {
      key: 's',
      code: 'KeyS',
      ctrlKey: true,
    })
    expect(handleSave).not.toHaveBeenCalled()
  })

  it('uses the current registry definition when an action id is bound', () => {
    const handleSave = vi.fn()
    const handleUndo = vi.fn()
    registerAction({...ACTIONS.SAVE, defaultKeys: 'mod+shift+s'})

    try {
      render(<TestHotkeysComponent onSave={handleSave} onUndo={handleUndo} />)

      fireEvent.keyDown(document.body, {
        key: 's',
        code: 'KeyS',
        ctrlKey: true,
      })
      expect(handleSave).not.toHaveBeenCalled()

      fireEvent.keyDown(document.body, {
        key: 's',
        code: 'KeyS',
        ctrlKey: true,
        shiftKey: true,
      })
      expect(handleSave).toHaveBeenCalledTimes(1)
    } finally {
      registerAction(ACTIONS.SAVE)
    }
  })
})
