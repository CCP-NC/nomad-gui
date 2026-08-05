import {ReactNode, useCallback, useState} from 'react'

import ProfilePopper from './ProfilePopper'

/**
 * Displays the account menu of the currently logged in user. Call `open` with
 * the element the menu should hang off - usually the button that triggered it -
 * and render `popper` next to it.
 */
export function useProfilePopper(): {
  open: (anchorEl: HTMLElement) => void
  close: () => void
  isOpen: boolean
  popper: ReactNode
} {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const close = useCallback(() => setAnchorEl(null), [])

  return {
    open: useCallback((element: HTMLElement) => setAnchorEl(element), []),
    close,
    isOpen: !!anchorEl,
    popper: (
      <ProfilePopper open={!!anchorEl} anchorEl={anchorEl} onClose={close} />
    ),
  }
}

export default useProfilePopper
