import {useRef} from 'react'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function useTrackChanges(values: any[]): boolean[] {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const lastValues = useRef<any[]>([])
  const result = (() => {
    if (lastValues.current.length === 0) {
      return values.map(() => true)
    }
    if (lastValues.current.length !== values.length) {
      console.error('The length of values must not change.')
      return values.map(() => true)
    }
    return values.map((value, index) => lastValues.current[index] !== value)
  })()

  lastValues.current = values

  return result
}
