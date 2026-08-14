import jmespath from 'jmespath'
import {isPlainObject} from 'lodash-es'

/**
 * A reference to a value in the archive of the entry that is currently being
 * viewed. Bindings may be used anywhere within an app configuration, where they
 * are replaced by the value they refer to before the app is displayed.
 */
export type Binding = {
  /**
   * The archive path to read, e.g. 'data/materials/material_key'.
   */
  $property: string
  /**
   * An optional JMESPath expression that is applied to the value found at
   * `$property`. Use it to combine or reshape several values below a section.
   */
  $expr?: string
  /**
   * How deep the section at `$property` is fetched. Only used together with
   * `$expr`, as a plain `$property` refers to a single value.
   */
  $depth?: number
}

/**
 * Whether the given value is a binding. Bindings are recognized by their shape so
 * that they can be used anywhere within a configuration.
 */
export function isBinding(value: unknown): value is Binding {
  return (
    isPlainObject(value) && typeof (value as Binding).$property === 'string'
  )
}

/**
 * Recursively walks the given configuration and calls the given callback for each
 * binding that is found.
 */
function forEachBinding(config: unknown, callback: (binding: Binding) => void) {
  if (isBinding(config)) {
    callback(config)
  } else if (Array.isArray(config)) {
    config.forEach((item) => forEachBinding(item, callback))
  } else if (isPlainObject(config)) {
    Object.values(config as object).forEach((item) =>
      forEachBinding(item, callback),
    )
  }
}

/**
 * Returns all of the bindings within the given configuration. Used for
 * determining the archive data that the configuration depends on.
 */
export function collectBindings(config: unknown): Binding[] {
  const bindings: Binding[] = []
  forEachBinding(config, (binding) => bindings.push(binding))
  return bindings
}

/**
 * Recursively replaces the bindings within the given configuration by the values
 * they refer to.
 *
 * Bindings that do not resolve to a value become `undefined` and their path is
 * reported in `unresolved`. Callers are expected to discard the configuration
 * altogether in that case: a configuration that silently misses a value could
 * e.g. turn a locked filter into a search without any filtering at all.
 *
 * @param config The configuration to resolve the bindings in.
 * @param getValue Returns the archive value at the given path.
 * @returns The resolved configuration and the paths that could not be resolved.
 */
export function resolveBindings<Type>(
  config: Type,
  getValue: (path: string) => unknown,
): {config: Type; unresolved: string[]} {
  const unresolved: string[] = []

  function resolve(value: unknown): unknown {
    if (isBinding(value)) {
      let resolved = getValue(value.$property)
      if (resolved !== undefined && resolved !== null && value.$expr) {
        resolved = jmespath.search(resolved, value.$expr)
      }
      if (resolved === undefined || resolved === null) {
        unresolved.push(value.$property)
      }
      return resolved
    }
    if (Array.isArray(value)) {
      return value.map(resolve)
    }
    if (isPlainObject(value)) {
      return Object.fromEntries(
        Object.entries(value as object).map(([key, item]) => [
          key,
          resolve(item),
        ]),
      )
    }
    return value
  }

  return {config: resolve(config) as Type, unresolved}
}
