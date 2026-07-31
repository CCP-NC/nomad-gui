import {vi} from 'vitest'

import {
  approxInteger,
  assert,
  getAbsoluteUrl,
  getRelativePath,
  makeFile,
  parseFromValuesOrFunc,
  splice,
} from './utils'

describe('parseFromValuesOrFunc', () => {
  it('parses a value', () => {
    const result = parseFromValuesOrFunc(1, 2)
    expect(result).toBe(1)
  })
  it('parses a function', () => {
    const result = parseFromValuesOrFunc((arg: number) => arg + 1, 2)
    expect(result).toBe(3)
  })
})

describe('splice', () => {
  it.each([
    ['middle', [2, 1, 6], [1, 2, 6, 4, 5]],
    ['first', [0, 1, 6], [6, 2, 3, 4, 5]],
    ['last', [4, 1, 6], [1, 2, 3, 4, 6]],
    ['insert', [2, 0, 6], [1, 2, 6, 3, 4, 5]],
  ])(
    'produces a new spliced array for %s',
    (descriptions, args, expectedResult) => {
      const arr = [1, 2, 3, 4, 5]
      const result = splice(arr, ...(args as [number, number, number]))
      expect(result).toEqual(expectedResult)
      expect(result).not.toBe(arr)
      expect(arr).toEqual([1, 2, 3, 4, 5])
    },
  )
})

describe('getRelativePath', () => {
  it('uses the non-standard relativePath set by react-dropzone', () => {
    expect(getRelativePath(makeFile('a.txt', 'dir/a.txt'))).toBe('dir/a.txt')
  })

  it.each([['./dir/a.txt'], ['/dir/a.txt']])(
    'strips a leading %s prefix',
    (relativePath) => {
      expect(getRelativePath(makeFile('a.txt', relativePath))).toBe('dir/a.txt')
    },
  )

  it('falls back to the file name for files picked with a file input', () => {
    // Files from a plain `<input type="file">` carry neither relativePath nor
    // a non-empty webkitRelativePath. This used to throw.
    const file = new File([''], 'a.txt')
    expect(getRelativePath(file)).toBe('a.txt')
  })

  it('keeps directory picks resolvable so callers can reject them', () => {
    const file = new File([''], 'a.txt')
    Object.defineProperty(file, 'webkitRelativePath', {value: 'dir/a.txt'})
    expect(getRelativePath(file)).toBe('dir/a.txt')
  })
})

describe('assert', () => {
  const consoleAssert = vi.spyOn(console, 'assert').mockImplementation(() => {})
  it('delegates to console assert and throws', () => {
    expect(() => assert(false, 'This is an error')).toThrow('This is an error')
    expect(consoleAssert).toHaveBeenCalledWith(false, 'This is an error')
  })
})

describe('approxInteger', () => {
  it('converts integers', () => {
    expect(approxInteger(0)).toBe('0')
    expect(approxInteger(1)).toBe('1')
    expect(approxInteger(999)).toBe('999')
    expect(approxInteger(1000)).toBe('1.00k')
    expect(approxInteger(1004)).toBe('1.00k')
    expect(approxInteger(1005)).toBe('1.01k')
    expect(approxInteger(999499)).toBe('999k')
    expect(approxInteger(999500)).toBe('1.00M')
    expect(approxInteger(1004999)).toBe('1.00M')
    expect(approxInteger(1005000)).toBe('1.01M')
    expect(approxInteger(Number.MAX_SAFE_INTEGER)).toBe('9.01P')
  })

  it('handles undefined', () => {
    expect(approxInteger(undefined)).toBeUndefined()
  })
})

describe('getRelativePath', () => {
  it('uses the filename for a normal picker file without relative path metadata', () => {
    expect(getRelativePath(new File(['content'], 'example.txt'))).toBe(
      'example.txt',
    )
  })
})

describe('getAbsoluteUrl', () => {
  it('builds an http url with the port', () => {
    expect(
      getAbsoluteUrl('localhost', 8000, false, '/fairdi/nomad/latest/north'),
    ).toBe('http://localhost:8000/fairdi/nomad/latest/north')
  })

  it('omits the port for https', () => {
    expect(
      getAbsoluteUrl('nomad-lab.eu', 8000, true, '/fairdi/nomad/latest/north'),
    ).toBe('https://nomad-lab.eu/fairdi/nomad/latest/north')
  })

  it('handles paths without a leading slash and missing ports', () => {
    expect(getAbsoluteUrl('localhost', undefined, false, 'north')).toBe(
      'http://localhost/north',
    )
  })

  it('returns paths that already are absolute', () => {
    expect(
      getAbsoluteUrl('localhost', 8000, false, 'https://north-base.com/north'),
    ).toBe('https://north-base.com/north')
  })

  it('returns the path when no host is known', () => {
    expect(getAbsoluteUrl(undefined, undefined, undefined, '/north')).toBe(
      '/north',
    )
  })

  it('handles an empty path', () => {
    expect(getAbsoluteUrl('localhost', 8000, false, undefined)).toBe(
      'http://localhost:8000',
    )
  })
})
