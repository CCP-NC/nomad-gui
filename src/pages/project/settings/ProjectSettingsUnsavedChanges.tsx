import {createContext, useContext, useEffect, useRef, useState} from 'react'
import type {ReactNode} from 'react'

import UnsavedChangesGuard from '../../../components/navigation/UnsavedChangesGuard'

type UnsavedChangesHandlers = {
  onDiscard: () => void
  onSave: () => Promise<boolean>
}

type ProjectSettingsUnsavedChangesContextValue = {
  setChanged: (changed: boolean) => void
  setHandlers: (handlers: UnsavedChangesHandlers | undefined) => void
}

const ProjectSettingsUnsavedChangesContext = createContext<
  ProjectSettingsUnsavedChangesContextValue | undefined
>(undefined)

export function ProjectSettingsUnsavedChangesProvider({
  children,
}: {
  children: ReactNode
}) {
  const [isChanged, setIsChanged] = useState(false)
  const handlers = useRef<UnsavedChangesHandlers>()

  const setHandlers = (nextHandlers: UnsavedChangesHandlers | undefined) => {
    handlers.current = nextHandlers
  }

  const handleDiscard = () => {
    handlers.current?.onDiscard()
    setIsChanged(false)
  }

  const handleSaveAndLeave = async () => {
    const saved = (await handlers.current?.onSave()) ?? false
    if (saved) {
      setIsChanged(false)
    }
    return saved
  }

  return (
    <UnsavedChangesGuard
      isChanged={isChanged}
      onDiscard={handleDiscard}
      onSave={handleSaveAndLeave}
    >
      <ProjectSettingsUnsavedChangesContext.Provider
        value={{setChanged: setIsChanged, setHandlers}}
      >
        {children}
      </ProjectSettingsUnsavedChangesContext.Provider>
    </UnsavedChangesGuard>
  )
}

export function useProjectSettingsUnsavedChanges(
  isChanged: boolean,
  handlers: UnsavedChangesHandlers,
) {
  const context = useContext(ProjectSettingsUnsavedChangesContext)
  if (!context) {
    throw new Error(
      'useProjectSettingsUnsavedChanges must be used within ProjectSettingsUnsavedChangesProvider',
    )
  }

  const {setChanged, setHandlers} = context
  const {onDiscard, onSave} = handlers
  useEffect(() => {
    setChanged(isChanged)
  }, [isChanged, setChanged])
  useEffect(() => {
    setHandlers({onDiscard, onSave})
    return () => setHandlers(undefined)
  }, [onDiscard, onSave, setHandlers])
}
