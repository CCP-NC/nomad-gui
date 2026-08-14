/*
 * Copyright The NOMAD Authors.
 *
 * This file is part of NOMAD. See https://nomad-lab.eu for further info.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {useCallback, useEffect, useRef, useState} from 'react'

import useMountedState from './useMountedState'

export type UseCopyToClipboardOptions = {
  resetDelayMs?: number
}

export type UseCopyToClipboardReturn = {
  copied: boolean
  copy: (text: string) => Promise<boolean>
  reset: (delayMs?: number) => void
}

/**
 * Copies text to the clipboard and tracks a transient "copied" flag.
 *
 * `copy` never throws: it returns `true` only when `writeText` succeeds and
 * `false` when the Clipboard API is missing or the write is rejected. `copied`
 * is set only after a successful write. Pass `resetDelayMs` to auto-clear the
 * flag after success; call `reset(delayMs?)` for call-site-controlled resets
 * (for example after a tooltip closes).
 *
 * @param options.resetDelayMs Optional delay in milliseconds after a successful
 *   copy before `copied` is cleared. Omit to leave reset to the caller.
 * @returns `{copied, copy, reset}`:
 *  - `copied`: `true` after a successful copy until reset.
 *  - `copy(text)`: writes `text` and returns whether it succeeded.
 *  - `reset(delayMs?)`: clears `copied` immediately, or after `delayMs`.
 *
 * @example
 * const {copied, copy} = useCopyToClipboard({resetDelayMs: 1500})
 * await copy(example)
 *
 * @example
 * const {copied, copy, reset} = useCopyToClipboard()
 * // on tooltip close:
 * reset(200)
 */
export default function useCopyToClipboard(
  options?: UseCopyToClipboardOptions,
): UseCopyToClipboardReturn {
  const {resetDelayMs} = options ?? {}
  const [copied, setCopied] = useState(false)
  const isMounted = useMountedState()
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>()

  const clearResetTimeout = useCallback(() => {
    if (timeoutRef.current !== undefined) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = undefined
    }
  }, [])

  useEffect(() => {
    return clearResetTimeout
  }, [clearResetTimeout])

  const reset = useCallback(
    (delayMs?: number) => {
      clearResetTimeout()
      const apply = () => {
        if (isMounted()) {
          setCopied(false)
        }
      }
      if (delayMs == null || delayMs <= 0) {
        apply()
        return
      }
      timeoutRef.current = setTimeout(apply, delayMs)
    },
    [clearResetTimeout, isMounted],
  )

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      const writeText = navigator.clipboard?.writeText
      if (!writeText) {
        return false
      }
      try {
        await writeText.call(navigator.clipboard, text)
        if (!isMounted()) {
          return true
        }
        setCopied(true)
        if (resetDelayMs != null) {
          reset(resetDelayMs)
        }
        return true
      } catch {
        return false
      }
    },
    [isMounted, reset, resetDelayMs],
  )

  return {copied, copy, reset}
}
