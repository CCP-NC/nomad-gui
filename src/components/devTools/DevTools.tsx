import {Divider, Tab, Tabs} from '@mui/material'
import {
  MutableRefObject,
  PropsWithChildren,
  useMemo,
  useRef,
  useState,
} from 'react'

import useRender from '../../hooks/useRender'
import DevToolsContainer from './DevToolsContainer'
import {DevToolsContextValue, devToolsContext} from './useDevTools'

export type DevToolsProps = PropsWithChildren & {
  enabled?: boolean
}

function DevToolsTabs({
  valueRef,
}: {
  valueRef: MutableRefObject<DevToolsContextValue | undefined>
}) {
  const render = useRender()
  const tabsRef = useRef(new Map<string, React.ReactNode>())
  const [tabValue, setTabValue] = useState<string | undefined>(undefined)

  valueRef.current = useMemo<DevToolsContextValue>(() => {
    return {
      registerTab: (value, content) => {
        tabsRef.current.set(value, content)
        render()
      },
      unregisterTab: (value) => {
        tabsRef.current.delete(value)
        render()
      },
    }
  }, [tabsRef, render])

  let currentTabValue: string | undefined
  if (tabValue && tabsRef.current.has(tabValue)) {
    currentTabValue = tabValue
  } else {
    currentTabValue = tabsRef.current.keys().next()?.value as string | undefined
  }

  if (!currentTabValue) {
    return ''
  }

  return (
    <DevToolsContainer>
      <Tabs
        value={currentTabValue}
        onChange={(_, newValue) => setTabValue(newValue)}
      >
        {Array.from(tabsRef.current.keys()).map((value, index) => (
          <Tab key={index} label={value} value={value} />
        ))}
      </Tabs>
      <Divider />
      <div>{tabsRef.current.get(currentTabValue)}</div>
    </DevToolsContainer>
  )
}

export default function DevTools({children, enabled}: DevToolsProps) {
  const valueRef = useRef<DevToolsContextValue | undefined>(undefined)
  const value = useMemo<DevToolsContextValue>(() => {
    return {
      registerTab: (value, children) => {
        valueRef.current?.registerTab(value, children)
      },
      unregisterTab: (value) => {
        valueRef.current?.unregisterTab(value)
      },
    }
  }, [])

  if (!enabled) {
    return children
  }

  return (
    <>
      <DevToolsTabs valueRef={valueRef} />
      <devToolsContext.Provider value={value}>
        {children}
      </devToolsContext.Provider>
    </>
  )
}
