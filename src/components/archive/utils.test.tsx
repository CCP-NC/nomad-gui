import {parseSectionPath} from './utils'

describe('parseSectionPath', () => {
  it('parses simple paths without arrays', () => {
    const result = parseSectionPath('archive/calculation/energy')
    expect(result).toEqual([
      {name: 'archive', path: 'archive', index: undefined},
      {name: 'calculation', path: 'archive/calculation', index: undefined},
      {name: 'energy', path: 'archive/calculation/energy', index: undefined},
    ])
  })

  it('parses paths with array indices', () => {
    const result = parseSectionPath('archive/run/0/calculation')
    expect(result).toEqual([
      {name: 'archive', path: 'archive', index: undefined},
      {name: 'run[0]', path: 'archive/run/0', index: '0'},
      {
        name: 'calculation',
        path: 'archive/run/0/calculation',
        index: undefined,
      },
    ])
  })

  it('parses paths with multiple array indices', () => {
    const result = parseSectionPath('archive/run/0/calculation/1/energy')
    expect(result).toEqual([
      {name: 'archive', path: 'archive', index: undefined},
      {name: 'run[0]', path: 'archive/run/0', index: '0'},
      {name: 'calculation[1]', path: 'archive/run/0/calculation/1', index: '1'},
      {
        name: 'energy',
        path: 'archive/run/0/calculation/1/energy',
        index: undefined,
      },
    ])
  })

  it('parses single segment paths', () => {
    const result = parseSectionPath('archive')
    expect(result).toEqual([
      {name: 'archive', path: 'archive', index: undefined},
    ])
  })

  it('parses single segment with array index', () => {
    const result = parseSectionPath('items/0')
    expect(result).toEqual([{name: 'items[0]', path: 'items/0', index: '0'}])
  })

  it('handles empty string', () => {
    const result = parseSectionPath('')
    expect(result).toEqual([{name: '', path: '', index: undefined}])
  })

  it('handles consecutive array indices correctly', () => {
    const result = parseSectionPath('matrix/0/1')
    expect(result).toEqual([
      {name: 'matrix[0]', path: 'matrix/0', index: '0'},
      {name: '1', path: 'matrix/0/1', index: undefined},
    ])
  })
})
