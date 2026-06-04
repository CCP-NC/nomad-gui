export type ActionAssetWidgetUiOptions = {
  marker?: string
  accept?: string[] | string
  capture?: 'user' | 'environment'
}

export function getAcceptList(
  options: ActionAssetWidgetUiOptions | undefined,
): string | undefined {
  const accept = options?.accept
  if (typeof accept === 'string') return accept
  if (Array.isArray(accept)) {
    return accept
      .filter((value): value is string => typeof value === 'string')
      .join(',')
  }
  return undefined
}

export function isImageUploadField(
  marker: string | undefined,
  accept: string | undefined,
): boolean {
  if (marker === 'image-upload') return true
  if (!accept) return false
  return accept.split(',').some((value) => value.trim().startsWith('image/'))
}

export function humanizeFieldName(name: string): string {
  return name
    .split('_')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ')
}

export function firstNonEmptyString(
  ...values: Array<unknown>
): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value
    }
  }
  return undefined
}

export function formatBytes(value: number): string {
  if (value < 1024) return `${value} B`
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`
  return `${(value / (1024 * 1024)).toFixed(1)} MB`
}

export function formatElapsedTime(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) ? totalSeconds : 0
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}
