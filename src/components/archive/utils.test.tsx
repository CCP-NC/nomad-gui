import {ArchiveChangeWithOldValue} from './useArchive'
import {parseSectionPath, serializeArchiveChanges} from './utils'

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

  it('normalizes legacy colon notation for indexed sections', () => {
    const result = parseSectionPath('archive/run:0/calculation:1/energy')
    expect(result).toEqual([
      {name: 'archive', path: 'archive', index: undefined},
      {name: 'run[0]', path: 'archive/run/0', index: '0'},
      {
        name: 'calculation[1]',
        path: 'archive/run/0/calculation/1',
        index: '1',
      },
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

describe('serializeArchiveChanges', () => {
  it('returns empty array for empty input', () => {
    expect(serializeArchiveChanges([])).toEqual([])
  })

  it('passes through simple changes without m_def or oldValue', () => {
    const changes: ArchiveChangeWithOldValue[] = [
      {path: 'data/name', new_value: 'test', action: 'upsert'},
    ]
    expect(serializeArchiveChanges(changes)).toEqual([
      {path: 'data/name', new_value: 'test', action: 'upsert'},
    ])
  })

  it('strips oldValue from the output', () => {
    const changes: ArchiveChangeWithOldValue[] = [
      {path: 'data/name', new_value: 'new', oldValue: 'old', action: 'upsert'},
    ]
    const result = serializeArchiveChanges(changes)
    expect(result).toEqual([
      {path: 'data/name', new_value: 'new', action: 'upsert'},
    ])
    expect(result[0]).not.toHaveProperty('oldValue')
  })

  it('normalizes m_def to just the schema name', () => {
    const changes: ArchiveChangeWithOldValue[] = [
      {
        path: 'data/section',
        new_value: {
          m_def: {m_def: 'MySchema@1.0'},
          some_field: 'value',
        },
        action: 'upsert',
      },
    ]
    expect(serializeArchiveChanges(changes)).toEqual([
      {
        path: 'data/section',
        new_value: {
          m_def: 'MySchema',
          some_field: 'value',
        },
        action: 'upsert',
      },
    ])
  })

  it('normalizes m_def without version', () => {
    const changes: ArchiveChangeWithOldValue[] = [
      {
        path: 'data/section',
        new_value: {
          m_def: {m_def: 'SimpleSchema'},
          field: 42,
        },
      },
    ]
    expect(serializeArchiveChanges(changes)).toEqual([
      {
        path: 'data/section',
        new_value: {
          m_def: 'SimpleSchema',
          field: 42,
        },
      },
    ])
  })

  it('handles m_def normalization and oldValue removal together', () => {
    const changes: ArchiveChangeWithOldValue[] = [
      {
        path: 'data/section',
        new_value: {
          m_def: {m_def: 'Schema@2.0'},
          name: 'new',
        },
        oldValue: {m_def: {m_def: 'Schema@2.0'}, name: 'old'},
        action: 'upsert',
      },
    ]
    const result = serializeArchiveChanges(changes)
    expect(result).toEqual([
      {
        path: 'data/section',
        new_value: {
          m_def: 'Schema',
          name: 'new',
        },
        action: 'upsert',
      },
    ])
    expect(result[0]).not.toHaveProperty('oldValue')
  })

  it('does not modify new_value when m_def is absent', () => {
    const changes: ArchiveChangeWithOldValue[] = [
      {
        path: 'data/section',
        new_value: {name: 'test', count: 5},
      },
    ]
    expect(serializeArchiveChanges(changes)).toEqual([
      {
        path: 'data/section',
        new_value: {name: 'test', count: 5},
      },
    ])
  })

  it('handles new_value being a primitive', () => {
    const changes: ArchiveChangeWithOldValue[] = [
      {path: 'data/value', new_value: 42},
    ]
    expect(serializeArchiveChanges(changes)).toEqual([
      {path: 'data/value', new_value: 42},
    ])
  })

  it('handles new_value being null or undefined', () => {
    const changes: ArchiveChangeWithOldValue[] = [
      {path: 'data/field', new_value: null},
      {path: 'data/other'},
    ]
    expect(serializeArchiveChanges(changes)).toEqual([
      {path: 'data/field', new_value: null},
      {path: 'data/other'},
    ])
  })

  it('handles remove action', () => {
    const changes: ArchiveChangeWithOldValue[] = [
      {path: 'data/section', action: 'remove', oldValue: 'was here'},
    ]
    const result = serializeArchiveChanges(changes)
    expect(result).toEqual([{path: 'data/section', action: 'remove'}])
    expect(result[0]).not.toHaveProperty('oldValue')
  })

  it('serializes multiple changes', () => {
    const changes: ArchiveChangeWithOldValue[] = [
      {path: 'data/a', new_value: 1, oldValue: 0},
      {
        path: 'data/b',
        new_value: {m_def: {m_def: 'X@1.0'}, val: 'y'},
        action: 'upsert',
      },
      {path: 'data/c', action: 'remove'},
    ]
    const result = serializeArchiveChanges(changes)
    expect(result).toEqual([
      {path: 'data/a', new_value: 1},
      {path: 'data/b', new_value: {m_def: 'X', val: 'y'}, action: 'upsert'},
      {path: 'data/c', action: 'remove'},
    ])
    expect(result[0]).not.toHaveProperty('oldValue')
  })

  it('does not mutate the original changes', () => {
    const changes: ArchiveChangeWithOldValue[] = [
      {
        path: 'data/section',
        new_value: {m_def: {m_def: 'S@1.0'}, x: 1},
        oldValue: 'prev',
      },
    ]
    serializeArchiveChanges(changes)
    expect(changes[0].oldValue).toBe('prev')
    expect((changes[0].new_value as {m_def: {m_def: string}}).m_def.m_def).toBe(
      'S@1.0',
    )
  })
})
