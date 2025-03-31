import {useEffect, useRef} from 'react'

import useElementId from './useElementId'

const colors = [
  'rgba(255, 99, 71, 1)', // Tomato
  'rgba(60, 179, 113, 1)', // Medium Sea Green
  'rgba(106, 90, 205, 1)', // Slate Blue
  'rgba(255, 165, 0, 1)', // Orange
  'rgba(30, 144, 255, 1)', // Dodger Blue
  'rgba(218, 112, 214, 1)', // Orchid
  'rgba(255, 215, 0, 1)', // Gold
  'rgba(70, 130, 180, 1)', // Steel Blue
  'rgba(220, 20, 60, 1)', // Crimson
  'rgba(0, 128, 128, 1)', // Teal
]

export default function useLogLifecycle(name: string, ...args: unknown[]) {
  const argsRef = useRef<unknown[]>(args)
  argsRef.current = args
  const id = useElementId()
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.log(
      `%c + mount ${name} (${id})`,
      `color: ${colors[id % colors.length]}`,
      ...argsRef.current,
    )
    return () => {
      // eslint-disable-next-line no-console
      console.log(
        `%c - unmount ${name} (${id})`,
        `color: ${colors[id % colors.length]}`,
        ...argsRef.current,
      )
    }
  }, [id, name])

  // eslint-disable-next-line no-console
  console.log(
    `%c # render ${name} (${id})`,
    `color: ${colors[id % colors.length]}`,
    ...argsRef.current,
  )
}
