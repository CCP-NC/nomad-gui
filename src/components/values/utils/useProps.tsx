import {createContext, useContext} from 'react'

export const propsContext = createContext<unknown>({})

export default function useProps<PropsType = unknown>(
  props: Partial<PropsType>,
): PropsType {
  const contextProps = useContext(propsContext) as PropsType
  return {
    ...contextProps,
    ...props,
  }
}
