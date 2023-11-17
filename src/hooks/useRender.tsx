import {useCallback, useState} from 'react'

export default function useRender() {
  const setState = useState(0)[1]
  return useCallback(() => setState((n) => n + 1), [setState])
}
