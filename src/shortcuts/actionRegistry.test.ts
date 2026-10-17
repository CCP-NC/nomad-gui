import {describe, expect, it} from 'vitest'

import {
  ACTIONS,
  ActionDefinition,
  getActionById,
  getAllActions,
  registerAction,
} from './index'

describe('actionRegistry', () => {
  it('includes core actions out of the box', () => {
    expect(getActionById(ACTIONS.SAVE.id)).toEqual(ACTIONS.SAVE)
    expect(getActionById(ACTIONS.UNDO.id)).toEqual(ACTIONS.UNDO)
    expect(getActionById(ACTIONS.REDO.id)).toEqual(ACTIONS.REDO)
  })

  it('lists all registered actions', () => {
    const all = getAllActions()
    expect(all).toContainEqual(ACTIONS.SAVE)
    expect(all).toContainEqual(ACTIONS.UNDO)
    expect(all).toContainEqual(ACTIONS.REDO)
  })

  it('allows registering a new action dynamically', () => {
    const customAction: ActionDefinition = {
      id: 'custom.test_action',
      label: 'Test Action',
      description: 'Custom action for tests',
      category: 'general',
      defaultKeys: 'mod+shift+x',
    }

    registerAction(customAction)
    expect(getActionById('custom.test_action')).toEqual(customAction)
    expect(getAllActions()).toContainEqual(customAction)
  })
})
