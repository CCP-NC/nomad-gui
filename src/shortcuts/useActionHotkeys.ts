import {DependencyList} from 'react'
import {HotkeyCallback, Options, useHotkeys} from 'react-hotkeys-hook'

import {ActionDefinition, getActionById} from './actionRegistry'

/**
 * React hook that binds a keyboard shortcut for an action defined in the Action Registry.
 *
 * Automatically pulls the configured shortcut keys, form element settings, and
 * preventDefault behaviors from the action definition, with optional overrides.
 */
export function useActionHotkeys(
  action: ActionDefinition | string,
  callback: HotkeyCallback,
  options?: Options,
  deps?: DependencyList,
) {
  const definition = typeof action === 'string' ? getActionById(action) : action
  if (!definition) {
    console.warn(
      `useActionHotkeys: Action "${action}" not found in Action Registry.`,
    )
  }

  const keys = definition
    ? Array.isArray(definition.defaultKeys)
      ? definition.defaultKeys.join(', ')
      : definition.defaultKeys
    : ''

  const mergedOptions: Options = {
    enableOnFormTags: definition?.enableOnFormTags,
    enableOnContentEditable: definition?.enableOnContentEditable,
    preventDefault: definition?.preventDefault,
    ...options,
  }

  return useHotkeys(keys, callback, mergedOptions, deps)
}
