import {createContext, useContext} from 'react'

export type ContainerContextProps = {
  depth: number
}

export const containerContext = createContext<
  ContainerContextProps | undefined
>(undefined)

export const useContainerContext = () => {
  return useContext(containerContext) || {depth: -1}
}
