/**
 * Detects if the current platform is macOS.
 */
export function isMac(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false
  }

  // Modern browsers support navigator.userAgentData
  const nav = navigator as Navigator & {
    userAgentData?: {platform?: string}
  }
  if (nav.userAgentData?.platform) {
    return /mac/i.test(nav.userAgentData.platform)
  }

  const platform = nav.platform || nav.userAgent || ''
  return /mac|iphone|ipad|ipod/i.test(platform)
}

/**
 * Normalizes and formats an individual key token according to the platform.
 */
function formatKeyToken(token: string, onMac: boolean): string {
  const normalized = token.trim().toLowerCase()

  if (onMac) {
    switch (normalized) {
      case 'mod':
      case 'meta':
      case 'cmd':
      case 'command':
        return '⌘'
      case 'ctrl':
      case 'control':
        return '⌃'
      case 'alt':
      case 'opt':
      case 'option':
        return '⌥'
      case 'shift':
        return '⇧'
      case 'enter':
      case 'return':
        return '↵'
      case 'esc':
      case 'escape':
        return 'Esc'
      case 'backspace':
        return '⌫'
      case 'tab':
        return 'Tab'
      default:
        return normalized.length === 1
          ? normalized.toUpperCase()
          : normalized.charAt(0).toUpperCase() + normalized.slice(1)
    }
  }

  switch (normalized) {
    case 'mod':
    case 'ctrl':
    case 'control':
      return 'Ctrl'
    case 'meta':
    case 'cmd':
    case 'command':
    case 'win':
      return 'Win'
    case 'alt':
    case 'opt':
    case 'option':
      return 'Alt'
    case 'shift':
      return 'Shift'
    case 'enter':
    case 'return':
      return 'Enter'
    case 'esc':
    case 'escape':
      return 'Esc'
    case 'backspace':
      return 'Backspace'
    case 'tab':
      return 'Tab'
    default:
      return normalized.length === 1
        ? normalized.toUpperCase()
        : normalized.charAt(0).toUpperCase() + normalized.slice(1)
  }
}

export interface FormatShortcutOptions {
  /**
   * Override platform detection (useful for testing or explicit overrides).
   */
  isMac?: boolean
}

/**
 * Formats a key combination string or array (e.g. 'mod+s' or ['mod+shift+z', 'mod+y'])
 * for display in UI, respecting platform conventions (Mac: ⌘S, ⌘⇧Z; Windows/Linux: Ctrl+S, Ctrl+Shift+Z).
 */
export function formatShortcut(
  keys: string | string[],
  options?: FormatShortcutOptions,
): string {
  const onMac = options?.isMac ?? isMac()

  // Select primary shortcut if array is passed
  const primaryKeys = Array.isArray(keys) ? keys[0] : keys
  if (!primaryKeys) return ''

  // If multiple comma-separated shortcuts in a single string, format first
  const primaryCombo = primaryKeys.split(',')[0].trim()

  const tokens = primaryCombo.split('+').map((t) => t.trim()).filter(Boolean)
  const formattedTokens = tokens.map((token) => formatKeyToken(token, onMac))

  if (onMac) {
    // On Mac, modifier symbols are commonly displayed without separators (e.g. ⌘S, ⌘⇧Z)
    return formattedTokens.join('')
  }

  // On Windows / Linux, keys are joined with '+' (e.g. Ctrl+S, Ctrl+Shift+Z)
  return formattedTokens.join('+')
}
