export interface FilePathValidationResult {
  value: string
  error: string
}

/**
 * Validates a single file/entry name (not a full path with directories).
 * Used by dialogs where the user types a new name for a file or entry, to
 * give an early warning for names the backend would reject.
 */
export function validateFilePath(filePath: string): FilePathValidationResult {
  const value = filePath?.trim() ?? ''

  if (value === '') {
    return {value, error: 'Filename is required.'}
  }

  if (value.includes('/')) {
    return {value, error: 'Filename must not contain "/".'}
  }

  if (value.includes('\0')) {
    return {value, error: 'Filename must not contain null characters.'}
  }

  if (value === '.' || value === '..') {
    return {value, error: 'Filename must not be "." or "..".'}
  }

  return {value, error: ''}
}

/**
 * Returns the parent folder path of a file/folder path by dropping the last
 * path segment (e.g. "a/b/c.txt" -> "a/b"). If the path has no parent
 * segment (or is undefined), `fallback` is returned instead.
 */
export function getParentFolderPath(
  path: string | undefined,
  fallback = '',
): string {
  return path?.split('/').slice(0, -1).join('/') || fallback
}

/**
 * Returns the full path (relative to the upload's raw folder) of a file or
 * folder row from the project files table.
 *
 * The graph API only puts a `path` on files (`FileResponse.path`) - folders
 * (`DirectoryResponse`) never have one, since the response only tells you
 * their name, nested under the folder that was queried. So for a folder row,
 * `row.path` is always `undefined` and the path has to be reconstructed from
 * the folder currently being browsed (typically the `_splat` route param,
 * see `ProjectFilesDeleteDialog`) plus the row's own name.
 *
 * `currentDirectoryPath` is '' at the raw root, so `filter(Boolean)` drops it
 * instead of joining it in (which would otherwise produce a leading "/name").
 */
export function getRowPath(
  row: {name: string; path?: string},
  currentDirectoryPath: string,
): string {
  return row.path ?? [currentDirectoryPath, row.name].filter(Boolean).join('/')
}
