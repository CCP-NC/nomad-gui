import {useParams} from '@tanstack/react-router'
import {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'

import {useArchiveEdit} from '../../api/mutations'
import useLatest from '../../hooks/useLatest'
import {MSectionResponse} from '../../models/graphResponseModels'
import {ACTIONS, formatActionShortcut, useActionHotkeys} from '../../shortcuts'
import {Quantity, Section, SubSection} from '../../utils/metainfo'
import {getPropertyLabel} from '../editor/PropertyEditor'
import {useSnackbar} from '../snackbar/useSnackbar'
import {isQuantityRequired} from '../values/utils/dynamicComponents'
import useArchive, {useArchiveChanges, useArchiveProperty} from './useArchive'
import {cleanUpArchiveChanges, serializeArchiveChanges} from './utils'

export function getMissingRequiredQuantities(
  section: MSectionResponse,
  definition = section.m_def as Section,
): string[] {
  const missing: string[] = []
  if (!definition || !section || typeof section !== 'object') return missing

  const quantitiesByName: Record<string, Quantity> = {}
  for (const [name, property] of Object.entries(
    definition.all_quantities || {},
  )) {
    quantitiesByName[name] = property
  }
  for (const property of definition.quantities || []) {
    quantitiesByName[property.name] = property
  }

  const requiredQuantities =
    Object.values(quantitiesByName).filter(isQuantityRequired)

  for (const property of requiredQuantities) {
    const value = section[property.name]
    if (value === undefined || value === null || value === '') {
      missing.push(getPropertyLabel(property.name, property))
    }
  }
  return missing
}

const EditContext = createContext<
  | {
      canSave: boolean
      tooltipTitle: string
      save: () => Promise<void>
      headerActionsElement: HTMLElement | null
      registerHeaderActions: (element: HTMLElement) => () => void
    }
  | undefined
>(undefined)

// Keep try/catch/finally outside the component so React Compiler can optimize it.
async function saveWithLock(
  savingRef: {current: boolean},
  saveChanges: () => Promise<unknown>,
  onError: (error: unknown) => void,
) {
  savingRef.current = true
  try {
    await saveChanges()
  } catch (error) {
    onError(error)
  } finally {
    savingRef.current = false
  }
}

// One provider owns edit shortcuts and saving for all responsive toolbar layouts.
export function EditProvider({
  children,
  enabled = true,
  disabled = false,
  archivePath,
}: PropsWithChildren<{
  enabled?: boolean
  disabled?: boolean
  archivePath?: string
}>) {
  return enabled ? (
    <EditController disabled={disabled} archivePath={archivePath}>
      {children}
    </EditController>
  ) : (
    children
  )
}

function EditController({
  children,
  disabled,
  archivePath,
}: PropsWithChildren<{disabled: boolean; archivePath?: string}>) {
  const {entryId, _splat: path} = useParams({strict: false})
  const {changeStack, redoStack, undo, redo, clearChangeStack} =
    useArchiveChanges()
  const canUndo = changeStack.length > 0
  const canRedo = redoStack.length > 0
  const [headerActionsElements, setHeaderActionsElements] = useState<
    HTMLElement[]
  >([])
  const registerHeaderActions = useCallback((element: HTMLElement) => {
    setHeaderActionsElements((elements) => [...elements, element])
    return () =>
      setHeaderActionsElements((elements) =>
        elements.filter((item) => item !== element),
      )
  }, [])

  useActionHotkeys(
    ACTIONS.UNDO.id,
    () => {
      if (canUndo) undo()
    },
    {enabled: !disabled},
    [canUndo, undo],
  )
  useActionHotkeys(
    ACTIONS.REDO.id,
    () => {
      if (canRedo) redo()
    },
    {enabled: !disabled},
    [canRedo, redo],
  )

  const archive = useArchive()
  // The overview route displays the data section without an archive path.
  const currentSectionPath = archivePath ?? (path || 'data')
  const {value: currentSection, getDefinition} =
    useArchiveProperty<MSectionResponse>(currentSectionPath)
  const currentSectionDefinition =
    (typeof currentSection?.m_def === 'object' &&
    currentSection.m_def !== null &&
    Array.isArray((currentSection.m_def as Section).quantities)
      ? (currentSection.m_def as Section)
      : undefined) ||
    ((getDefinition() as SubSection | undefined)?.sub_section as
      Section | undefined)
  const {showSnackbar, showError} = useSnackbar()
  const {mutateAsync: saveChanges, isPending} = useArchiveEdit(
    entryId as string,
    {onSaveConfirmed: clearChangeStack},
  )
  const savingRef = useRef(false)
  const saveTimeoutRef = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(saveTimeoutRef.current), [])

  const save = async () => {
    if (disabled) return
    const pendingChanges = archive.changeStack
    if (pendingChanges.length === 0 || isPending || savingRef.current) return
    const missingRequiredQuantities = currentSection
      ? getMissingRequiredQuantities(currentSection, currentSectionDefinition)
      : []
    if (missingRequiredQuantities.length > 0) {
      showSnackbar(
        `Changes cannot be saved. ${missingRequiredQuantities.length} ${missingRequiredQuantities.length === 1 ? 'required quantity is' : 'required quantities are'} missing.`,
        {variant: 'error'},
      )
      return
    }

    const cleanedChanges = cleanUpArchiveChanges(pendingChanges)
    const apiChanges = serializeArchiveChanges(cleanedChanges)
    await saveWithLock(savingRef, () => saveChanges(apiChanges), showError)
  }

  const latestSave = useLatest(save)
  const canSave = changeStack.length > 0 && !isPending && !disabled
  const shortcutHint = ` (${formatActionShortcut(ACTIONS.SAVE.id)})`

  useActionHotkeys(
    ACTIONS.SAVE.id,
    (event) => {
      const target = event.target
      const field =
        target instanceof HTMLElement
          ? target.closest<HTMLElement>(
              'input, select, textarea, [contenteditable="true"]',
            )
          : null
      if (field) {
        // Commit the focused field before reading the archive's pending changes.
        // Capture prevents Lexical from consuming this shortcut first.
        event.stopPropagation()
        field.blur()
        if (saveTimeoutRef.current === undefined) {
          saveTimeoutRef.current = window.setTimeout(() => {
            saveTimeoutRef.current = undefined
            void latestSave.current()
          }, 0)
        }
        return
      }
      void latestSave.current()
    },
    {enabled: !disabled, eventListenerOptions: {capture: true}},
    [latestSave],
  )

  const tooltipTitle =
    changeStack.length === 0
      ? `No changes to save${shortcutHint}`
      : isPending
        ? 'Saving changes...'
        : `Save changes to archive${shortcutHint}`

  return (
    <EditContext.Provider
      value={{
        canSave,
        tooltipTitle,
        save,
        headerActionsElement: headerActionsElements.at(-1) ?? null,
        registerHeaderActions,
      }}
    >
      {children}
    </EditContext.Provider>
  )
}

export function useOptionalEdit() {
  return useContext(EditContext)
}

export function useEdit() {
  const context = useOptionalEdit()
  if (!context) throw new Error('useEdit requires an EditProvider')
  return context
}
