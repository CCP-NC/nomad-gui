import {format} from 'd3-format'
import {formatRelative} from 'date-fns'

/**
 * Parses a value or a function that returns a value, based on the provided argument.
 * If the input is a function, it's invoked with the provided argument; otherwise, the input value is returned.
 *
 * @param fn - The value or function to parse.
 * @param arg - The argument to pass to the function (if a function is provided).
 * @returns The parsed value or the result of the function invocation.
 */
export const parseFromValuesOrFunc = <T, U>(
  fn: ((arg: U) => T) | T | undefined,
  arg: U,
): T | undefined => (fn instanceof Function ? fn(arg) : fn)

/**
 * Like Array.splice but produces a new array on an immutable array.
 */
export function splice<T>(
  arr: T[],
  start: number,
  deleteCount: number,
  ...addItem: T[]
) {
  const result = []
  if (start > 0) {
    result.push(...arr.slice(0, start))
  }
  result.push(...addItem)
  const len = result.length - addItem.length
  const count = deleteCount <= 0 ? len : len + deleteCount
  if (arr[count]) {
    result.push(...arr.slice(count))
  }
  return result
}

export function assert(
  condition: unknown,
  message?: string,
): asserts condition {
  // eslint-disable-next-line no-console
  console.assert(condition, message)
  if (!condition) {
    throw new Error(message)
  }
}

export const ignoreSsrWarning =
  '/* emotion-disable-server-rendering-unsafe-selector-warning-please-do-not-use-this-the-warning-exists-for-a-reason */'

export function formatRelativeDate(date?: Date) {
  if (!date) return undefined
  return formatRelative(date, new Date())
}

/**
 * Returns a File object with non-standard `relativePath` property
 */
export function makeFile(
  name: string,
  relativePath: string = name,
  contents: File | string = '',
): File {
  const type = contents instanceof File ? contents.type : ''
  const file = new File([contents], name, {type})
  Object.defineProperty(file, 'relativePath', {value: relativePath})
  return file
}

/**
 * Returns a File object for testing with non-standard `relativePath` property
 */
export function makeTestFile(
  name: string,
  relativePath: string = name,
  contents: string = `contents of ${name}`,
): File {
  return makeFile(name, relativePath, contents)
}

/**
 * Returns the relative path of a File, stripping any leading `./` or `/`.
 *
 * Uses non-standard `relativePath` extension, which seems more reliable for
 * mixed file/directory uploads in Chrome (we cannot use webkitdirectory).
 */
export function getRelativePath(file: File): string {
  // The "standard" webkitRelativePath does not work reliably in Chrome for mixed files/dirs.
  // Using non-standard relativePath, which prepends / in Firefox and ./ in Chrome.
  // Only files that came through react-dropzone carry `relativePath`. Files
  // picked with a plain `<input type="file">` have neither it nor a non-empty
  // `webkitRelativePath`, so fall back to the bare file name. Directory picks
  // still yield a path with `/` and are rejected by the callers as before.
  const {relativePath, webkitRelativePath} = file as File & {
    relativePath?: string
  }
  const rawPath = relativePath || webkitRelativePath || file.name || ''
  return rawPath.replace(/^\.?\//, '')
}

/* Converts an integer to a string with SI prefix appended */
export function approxInteger(num?: number): string | undefined {
  if (num === undefined) return undefined
  if (num === 0) return '0'
  if (num < 1000) return num.toString()
  return format('.3s')(num)
}

export function isValidHttpUrl(str: string) {
  try {
    const url = new URL(str)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Turns a relative path into an absolute URL using the given host, port and
 * protocol.
 *
 * The port is only used for plain http, https deployments are assumed to be served on the
 * default port. Paths that already contain a protocol are returned as is, and if no host
 * is known the path is returned unchanged.
 */
export function getAbsoluteUrl(
  host?: string,
  port?: string | number,
  https?: boolean,
  path?: string,
): string {
  const relativePath = path ?? ''
  if (/^[a-z][a-z\d+\-.]*:\/\//i.test(relativePath)) return relativePath
  if (!host) return relativePath
  const protocol = https ? 'https' : 'http'
  const portPart = !https && port !== undefined && port !== '' ? `:${port}` : ''
  const pathPart = relativePath ? `/${relativePath.replace(/^\/+/, '')}` : ''
  return `${protocol}://${host}${portPart}${pathPart}`
}

const PAGE_LABEL_MAP: Record<string, string> = {
  projects: 'projects',
  north: 'NOMAD Remote Tools Hub (NORTH)',
  actions: 'actions',
}

export function derivePageLabelFromPath(pathname: string): string | undefined {
  // pathname like "host/projects/.../..." -> take "projects"
  const first = (pathname.replace(/^\/+/, '').split('/')[0] || '').toLowerCase()
  const mapped = PAGE_LABEL_MAP[first] ?? first

  if (!mapped) return undefined
  const pretty = decodeURIComponent(mapped).replace(/[-_]+/g, ' ').trim()
  return pretty ?? undefined
}
