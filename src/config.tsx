import React from 'react'

interface Config {
  debug: boolean
}

const config: Config = {
  debug: false,
}

const configContext = React.createContext(config)

export function useConfig(): Config {
  return config
}

export function ConfigProvider({children}: {children: React.ReactNode}) {
  return (
    <configContext.Provider value={config}>{children}</configContext.Provider>
  )
}
