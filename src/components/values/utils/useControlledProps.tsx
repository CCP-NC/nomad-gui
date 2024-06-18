import {useCallback} from 'react'

import useLocalState from '../../../hooks/useLocalState'
import ContainerProps from '../containers/ContainerProps'
import useProps from '../utils/useProps'

/**
 * The container props `displayUnit`, `displayUnitLocked`,
 * `error`, and `focus` or only optionally controlled.
 * This hooks uses local state to control these props internally, while
 * still allowing the parent to control them when desired.
 */
export default function useControlledProps<
  Props extends Pick<
    ContainerProps,
    | 'displayUnit'
    | 'onDisplayUnitChange'
    | 'displayUnitLocked'
    | 'onDisplayUnitLockedChange'
    | 'error'
    | 'onError'
    | 'helperText'
    | 'unit'
    | 'focused'
    | 'onFocus'
    | 'onBlur'
  >,
>(props: Props): Props {
  const {
    displayUnit: controlledDisplayUnit,
    onDisplayUnitChange,
    displayUnitLocked: controlledDisplayUnitLocked,
    onDisplayUnitLockedChange,
    error: controlledError,
    helperText,
    onError,
    focused: controlledFocused,
    onFocus,
    onBlur,
    ...containerProps
  } = useProps(props)
  const {unit} = containerProps

  const [displayUnitLocked, setDisplayUnitLocked] = useLocalState(
    controlledDisplayUnitLocked === undefined
      ? true
      : controlledDisplayUnitLocked,
    {onChange: onDisplayUnitLockedChange},
  )

  const [displayUnit, setDisplayUnit] = useLocalState(
    controlledDisplayUnit || unit,
    {
      onChange: onDisplayUnitChange,
    },
  )

  const [error, setError] = useLocalState(
    controlledError ? helperText : undefined,
    {
      onChange: (error: string) => {
        onError?.(error)
      },
    },
  )

  const [focused, setFocused] = useLocalState(false)
  const handleFocus = useCallback(() => {
    setFocused(true)
    onFocus?.()
  }, [onFocus, setFocused])
  const handleBlur = useCallback(() => {
    setFocused(false)
    onBlur?.()
  }, [onBlur, setFocused])

  return {
    ...containerProps,
    displayUnit,
    onDisplayUnitChange: setDisplayUnit,
    displayUnitLocked,
    onDisplayUnitLockedChange: setDisplayUnitLocked,
    error: !!error,
    helperText: error || helperText,
    onError: setError,
    focused,
    onBlur: handleBlur,
    onFocus: handleFocus,
  } as Props
}
