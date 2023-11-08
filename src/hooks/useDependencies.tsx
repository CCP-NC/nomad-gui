import {DependencyList, useRef} from 'react'

export default function useDependencies(values: DependencyList): boolean[] {
  const lastValues = useRef<DependencyList>([])

  const changedValues = (() => {
    if (lastValues.current.length === 0) {
      return values.map(() => true)
    }
    if (lastValues.current.length !== values.length) {
      // eslint-disable-next-line no-console
      console.error('The length of values must not change.')
      return values.map(() => true)
    }
    return values.map((value, index) => lastValues.current[index] !== value)
  })()

  lastValues.current = values

  return changedValues
}
