import {useRef} from 'react'

const counter = {
  count: 0,
}
export default function useElementId() {
  const id = useRef<number>(counter.count)
  if (id.current === counter.count) {
    counter.count++
  }
  return id.current
}
