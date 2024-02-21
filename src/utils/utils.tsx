/**
 * Checks if the provided value is an object and not an array or null.
 *
 * @param obj - The value to check.
 * @returns A boolean indicating whether the value is an object or not.
 */
export function isObject(obj: unknown): boolean {
  return typeof obj === 'object' && !Array.isArray(obj) && obj !== null
}

/**
 * Parses a value or a function that returns a value, based on the provided argument.
 * If the input is a function, it's invoked with the provided argument; otherwise, the input value is returned.
 *
 * @param fn - The value or function to parse.
 * @param arg - The argument to pass to the function (if a function is provided).
 * @returns The parsed value or the result of the function invocation.
 */
export const parseFromValuesOrFunc = <T, U>(
  fn: ((arg: U) => T) | T | undefined,
  arg: U,
): T | undefined => (fn instanceof Function ? fn(arg) : fn)
