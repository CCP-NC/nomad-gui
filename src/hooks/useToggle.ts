import {Reducer, useReducer} from 'react'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toggleReducer = (state: boolean, nextValue?: any) =>
  typeof nextValue === 'boolean' ? nextValue : !state

/**
 * React state hook that tracks value of a boolean.
 *
 * @param initialValue The initial boolean state.
 * @returns A `[value, toggle]` tuple:
 *  - `value`: the current boolean state.
 *  - `toggle(nextValue?)`: flips the state when called with no/non-boolean
 *    argument, or sets it when passed a boolean.
 *
 * @example
 * const [isOpen, toggleOpen] = useToggle(false)
 * toggleOpen()      // flips
 * toggleOpen(true)  // forces open
 */
const useToggle = (
  initialValue: boolean,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): [boolean, (nextValue?: any) => void] => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return useReducer<Reducer<boolean, any>>(toggleReducer, initialValue)
}

export default useToggle
