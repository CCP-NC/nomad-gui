import {atom, useAtom, useStore} from 'jotai'
import {useEffect, useRef} from 'react'

/** One-shot focus intent set when a subsection is created. */
export const pendingSectionCreationFocusAtom = atom<string | null>(null)

const editableFieldSelector =
  'input:not([disabled]):not([readonly]):not([type="hidden"]):not([type="file"]), textarea:not([disabled]):not([readonly]), select:not([disabled]), [contenteditable="true"]'
const interactiveControlSelector = 'button:not([disabled]), [tabindex="0"]'

function focusFirstAvailable(container: HTMLElement | null, selector: string) {
  if (!container) return false

  for (const control of container.querySelectorAll<HTMLElement>(selector)) {
    if (
      control.getAttribute('tabindex') === '-1' ||
      control.closest(
        '[hidden], [inert], [aria-hidden="true"], [aria-disabled="true"]',
      )
    )
      continue

    // Hover-only actions and controls inside hidden panels are not valid targets.
    let visible = true
    for (
      let element: HTMLElement | null = control;
      element;
      element = element.parentElement
    ) {
      const style = window.getComputedStyle(element)
      if (
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        style.visibility === 'collapse'
      ) {
        visible = false
        break
      }
    }
    if (!visible) continue

    control.focus()
    if (document.activeElement === control) return true
  }
  return false
}

export function useSchemaConfirmationFocus(isBrowsingSubtype: boolean) {
  const confirmSchemaRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (isBrowsingSubtype) confirmSchemaRef.current?.focus()
  }, [isBrowsingSubtype])
  return confirmSchemaRef
}

export function useSectionCreationFocus({
  path,
  writable,
  ready,
}: {
  path: string
  writable: boolean
  /** All quantity batches have committed, so a fallback cannot skip a later field. */
  ready: boolean
}) {
  const [pendingSectionPath, setPendingSectionPath] = useAtom(
    pendingSectionCreationFocusAtom,
  )
  const store = useStore()
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(
    () => () => {
      if (store.get(pendingSectionCreationFocusAtom) === path) {
        setPendingSectionPath(null)
      }
    },
    [path, setPendingSectionPath, store],
  )

  // Schema browsing keeps the section read-only. Apply creation focus only after
  // confirmation makes it writable and progressive rendering finishes.
  useEffect(() => {
    if (
      !pendingSectionPath ||
      !writable ||
      !ready ||
      path !== pendingSectionPath
    )
      return
    const focusFirst = () => {
      if (
        focusFirstAvailable(containerRef.current, editableFieldSelector) ||
        focusFirstAvailable(containerRef.current, interactiveControlSelector)
      ) {
        setPendingSectionPath(null)
        return true
      }
      return false
    }

    if (!focusFirst()) {
      const timer = window.setTimeout(() => {
        // Schema confirmation removes the focused button, leaving body active.
        // If the user has focused another control during the delay, honor that
        // choice and clear the one-shot creation intent.
        if (document.activeElement !== document.body || !focusFirst()) {
          setPendingSectionPath(null)
        }
      }, 50)
      return () => window.clearTimeout(timer)
    }
  }, [pendingSectionPath, path, setPendingSectionPath, ready, writable])

  return containerRef
}
