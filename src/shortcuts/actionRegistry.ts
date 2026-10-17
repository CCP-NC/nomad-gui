import {FormatShortcutOptions, formatShortcut} from './formatShortcut'

export interface ActionDefinition {
  /**
   * Unique identifier for the action (e.g. 'archive.save', 'archive.undo').
   */
  id: string

  /**
   * Human-readable label for the action (e.g. 'Save', 'Undo').
   */
  label: string

  /**
   * Optional longer description of what the action does.
   */
  description?: string

  /**
   * Category of the action for grouping in registries or command palettes.
   */
  category?: 'archive' | 'navigation' | 'editor' | 'general'

  /**
   * Default shortcut key combination(s), e.g. 'mod+s' or ['mod+shift+z', 'mod+y'].
   */
  defaultKeys: string | string[]

  /**
   * Whether this shortcut should remain active inside form fields.
   * If an array of tag names is passed (e.g. ['input', 'select', 'textarea']),
   * it enables on those elements. If boolean, enables on all form elements.
   * Defaults to false in react-hotkeys-hook.
   */
  enableOnFormTags?: boolean | Array<'input' | 'select' | 'textarea'>

  /**
   * Whether this shortcut is active inside contentEditable elements (e.g. Lexical).
   */
  enableOnContentEditable?: boolean

  /**
   * Whether to prevent the browser's default action (e.g. preventing 'Save Page As...').
   */
  preventDefault?: boolean
}

/**
 * Core built-in actions.
 */
export const ACTIONS = {
  SAVE: {
    id: 'archive.save',
    label: 'Save',
    description: 'Save changes to archive',
    category: 'archive',
    defaultKeys: 'mod+s',
    enableOnFormTags: true,
    enableOnContentEditable: true,
    preventDefault: true,
  },
  UNDO: {
    id: 'archive.undo',
    label: 'Undo',
    description: 'Undo last change',
    category: 'archive',
    defaultKeys: 'mod+z',
    preventDefault: true,
  },
  REDO: {
    id: 'archive.redo',
    label: 'Redo',
    description: 'Redo last undone change',
    category: 'archive',
    defaultKeys: ['mod+shift+z', 'mod+y'],
    preventDefault: true,
  },
} as const satisfies Record<string, ActionDefinition>

export type ActionId = (typeof ACTIONS)[keyof typeof ACTIONS]['id']

// Dynamic action registry map to support runtime extensibility
const registry = new Map<string, ActionDefinition>()

// Initialize registry with core actions
Object.values(ACTIONS).forEach((action) => {
  registry.set(action.id, action)
})

/**
 * Registers or overrides an action in the Action Registry.
 */
export function registerAction(action: ActionDefinition): void {
  registry.set(action.id, action)
}

/**
 * Retrieves an action definition by its ID.
 */
export function getActionById(id: string): ActionDefinition | undefined {
  return registry.get(id)
}

/**
 * Retrieves all registered actions.
 */
export function getAllActions(): ActionDefinition[] {
  return Array.from(registry.values())
}

/**
 * Formats the shortcut for an action or action ID for display in tooltips and menus.
 */
export function formatActionShortcut(
  action: ActionDefinition | string,
  options?: FormatShortcutOptions,
): string {
  const definition = typeof action === 'string' ? getActionById(action) : action
  if (!definition) return ''
  return formatShortcut(definition.defaultKeys, options)
}
