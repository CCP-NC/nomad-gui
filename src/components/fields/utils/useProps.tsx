import React from 'react'

export const propsContext = React.createContext<unknown>(undefined)

function useProps<T>(props: T): T {
  const context = React.useContext(propsContext) as {props: T}
  if (context === undefined) {
    return props
  }
  return {...context, ...props} as T
}

export default useProps
