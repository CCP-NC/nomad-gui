import {type SxProps, type Theme} from '@mui/material'
import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useState,
} from 'react'

import SchemaDrawer, {SchemaDefinition} from './SchemaDrawer'

type SchemaDrawerContextType = {
  openSchemaDrawer: (definition: SchemaDefinition) => void
}

const SchemaDrawerContext = createContext<SchemaDrawerContextType | null>(null)

export function SchemaDrawerProvider({
  children,
  sx,
}: {
  children: ReactNode
  sx?: SxProps<Theme>
}) {
  const [open, setOpen] = useState(false)
  const [history, setHistory] = useState<SchemaDefinition[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  const currentDefinition = history[historyIndex] ?? null

  const openSchemaDrawer = useCallback((def: SchemaDefinition) => {
    setHistory([def])
    setHistoryIndex(0)
    setOpen(true)
  }, [])

  const navigate = useCallback(
    (def: SchemaDefinition) => {
      setHistory((prev) => [...prev.slice(0, historyIndex + 1), def])
      setHistoryIndex((prev) => prev + 1)
    },
    [historyIndex],
  )

  const goToIndex = useCallback((i: number) => setHistoryIndex(i), [])

  const handleClose = useCallback(() => setOpen(false), [])

  return (
    <SchemaDrawerContext.Provider value={{openSchemaDrawer}}>
      {children}
      <SchemaDrawer
        definition={currentDefinition}
        open={open}
        onClose={handleClose}
        onNavigate={navigate}
        history={history}
        historyIndex={historyIndex}
        onGoToIndex={goToIndex}
        sx={sx}
      />
    </SchemaDrawerContext.Provider>
  )
}

/**
 * Returns the schema drawer context, or null if not within a SchemaDrawerProvider.
 * Components that use this hook should gracefully handle the null case.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useSchemaDrawer() {
  return useContext(SchemaDrawerContext)
}
