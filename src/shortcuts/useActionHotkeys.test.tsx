import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {ACTIONS, registerAction, useActionHotkeys} from './index'

function TestHotkeysComponent({
  onSave,
  onCustom,
  saveEnabled = true,
}: {
  onSave: () => void
  onCustom?: () => void
  saveEnabled?: boolean
}) {
  useActionHotkeys(ACTIONS.SAVE.id, () => onSave(), {enabled: saveEnabled})
  useActionHotkeys(
    {
      id: 'test.action',
      label: 'Test Action',
      defaultKeys: 'mod+k',
    },
    () => onCustom?.(),
  )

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

    render(<TestHotkeysComponent onSave={handleSave} />)

    // Fire Mod+S (ctrlKey in jsdom with code KeyS) on document body
    fireEvent.keyDown(document.body, {
      key: 's',
      code: 'KeyS',
      ctrlKey: true,
    })
    expect(handleSave).toHaveBeenCalledTimes(1)
  })

  it('triggers save action with form tags enabled even from within an input', () => {
    const handleSave = vi.fn()

    render(<TestHotkeysComponent onSave={handleSave} />)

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

  it('does not trigger action when inside a form input if enableOnFormTags is false by default', () => {
    const handleSave = vi.fn()
    const handleCustom = vi.fn()

    render(
      <TestHotkeysComponent onSave={handleSave} onCustom={handleCustom} />,
    )

    const input = screen.getByTestId('test-input')
    input.focus()

    // Fire Mod+K inside input
    fireEvent.keyDown(input, {
      key: 'k',
      code: 'KeyK',
      ctrlKey: true,
    })
    expect(handleCustom).not.toHaveBeenCalled()
  })

  it('respects the enabled option when false', () => {
    const handleSave = vi.fn()

    render(
      <TestHotkeysComponent
        onSave={handleSave}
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
    registerAction({...ACTIONS.SAVE, defaultKeys: 'mod+shift+s'})

    try {
      render(<TestHotkeysComponent onSave={handleSave} />)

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
