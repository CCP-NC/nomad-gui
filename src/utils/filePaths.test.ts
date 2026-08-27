import {describe, expect, it} from 'vitest'

import {getParentFolderPath, getRowPath, validateFilePath} from './filePaths'

describe('validateFilePath', () => {
  it('accepts a plain filename', () => {
    expect(validateFilePath('report.csv')).toEqual({
      value: 'report.csv',
      error: '',
    })
  })

  it('trims surrounding whitespace', () => {
    expect(validateFilePath('  report.csv  ')).toEqual({
      value: 'report.csv',
      error: '',
    })
  })

  it('rejects an empty name', () => {
    expect(validateFilePath('')).toEqual({
      value: '',
      error: 'Filename is required.',
    })
  })

  it('rejects a name that is only whitespace', () => {
    expect(validateFilePath('   ')).toEqual({
      value: '',
      error: 'Filename is required.',
    })
  })

  it('rejects a name containing a slash', () => {
    expect(validateFilePath('path/file.csv')).toEqual({
      value: 'path/file.csv',
      error: 'Filename must not contain "/".',
    })
  })

  it('rejects a name containing a null character', () => {
    expect(validateFilePath('file\0.csv')).toEqual({
      value: 'file\0.csv',
      error: 'Filename must not contain null characters.',
    })
  })

  it('rejects "."', () => {
    expect(validateFilePath('.')).toEqual({
      value: '.',
      error: 'Filename must not be "." or "..".',
    })
  })

  it('rejects ".."', () => {
    expect(validateFilePath('..')).toEqual({
      value: '..',
      error: 'Filename must not be "." or "..".',
    })
  })
})

describe('getParentFolderPath', () => {
  it('returns the parent folder for a nested path', () => {
    expect(getParentFolderPath('a/b/c.txt')).toBe('a/b')
  })

  it('returns the parent folder for a single-level nested path', () => {
    expect(getParentFolderPath('a/c.txt')).toBe('a')
  })

  it('falls back to the default when there is no parent segment', () => {
    expect(getParentFolderPath('c.txt')).toBe('')
  })

  it('uses the given fallback when there is no parent segment', () => {
    expect(getParentFolderPath('c.txt', '/')).toBe('/')
  })

  it('falls back to the default when the path is undefined', () => {
    expect(getParentFolderPath(undefined)).toBe('')
  })

  it('uses the given fallback when the path is undefined', () => {
    expect(getParentFolderPath(undefined, '/')).toBe('/')
  })

  it('falls back to the default when the path is empty', () => {
    expect(getParentFolderPath('')).toBe('')
  })

  it('handles a leading slash by falling back (no true parent segment)', () => {
    expect(getParentFolderPath('/c.txt', '/')).toBe('/')
  })

  it('drops a trailing slash segment when computing the parent', () => {
    expect(getParentFolderPath('a/b/')).toBe('a/b')
  })
})

describe('getRowPath', () => {
  it('uses the row path as-is when it already has one (file rows)', () => {
    expect(
      getRowPath({name: 'report.csv', path: 'folder-a/report.csv'}, 'ignored'),
    ).toBe('folder-a/report.csv')
  })

  it('reconstructs the path from the current directory and name when the row has no path (folder rows)', () => {
    expect(getRowPath({name: 'my-folder'}, 'folder-a')).toBe(
      'folder-a/my-folder',
    )
  })

  it('reconstructs a root-level path when the current directory is empty', () => {
    expect(getRowPath({name: 'my-folder'}, '')).toBe('my-folder')
  })
})
