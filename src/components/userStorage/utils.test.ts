import {getByPath, setByPath, unsetByPath} from './utils'

describe('getByPath', () => {
  it('reads a top-level key', () => {
    expect(getByPath({theme: 'dark'}, 'theme')).toBe('dark')
  })

  it('reads a nested key', () => {
    const obj = {appearance: {theme: {name: 'dark'}}}
    expect(getByPath(obj, 'appearance.theme.name')).toBe('dark')
  })

  it('returns undefined for missing path', () => {
    expect(getByPath({}, 'a.b.c')).toBeUndefined()
  })
})

describe('setByPath', () => {
  it('sets a top-level key', () => {
    expect(setByPath({}, 'theme', 'dark')).toEqual({theme: 'dark'})
  })

  it('sets a nested key, creating intermediaries', () => {
    const result = setByPath({}, 'appearance.theme.name', 'dark')
    expect(result).toEqual({appearance: {theme: {name: 'dark'}}})
  })

  it('preserves sibling keys', () => {
    const obj = {appearance: {theme: {name: 'light'}, fontSize: 14}}
    const result = setByPath(obj, 'appearance.theme.name', 'dark')
    expect(result).toEqual({appearance: {theme: {name: 'dark'}, fontSize: 14}})
  })
})

describe('unsetByPath', () => {
  it('removes a top-level key', () => {
    const result = unsetByPath({a: 1, b: 2}, 'a')
    expect(result).toEqual({b: 2})
  })

  it('removes a nested key', () => {
    const obj = {appearance: {theme: {name: 'dark', mode: 'auto'}}}
    const result = unsetByPath(obj, 'appearance.theme.name')
    expect(result).toEqual({appearance: {theme: {mode: 'auto'}}})
  })
})
