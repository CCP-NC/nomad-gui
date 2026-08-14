import {describe, expect, it} from 'vitest'

import {collectBindings, isBinding, resolveBindings} from './appBindings'

const values: Record<string, unknown> = {
  'data/materials/material_key': 'abc123',
  'data/materials/n_entries': 7,
  'data/materials/tags': ['a', 'b'],
  'data/materials': {entries: [{id: 'one'}, {id: 'two'}]},
}

const getValue = (path: string) => values[path]

describe('isBinding', () => {
  it.each([
    [{$property: 'data/a'}, true],
    [{$property: 'data/a', $expr: 'b'}, true],
    [{$property: 1}, false],
    [{search_quantity: 'entry_name'}, false],
    [[{$property: 'data/a'}], false],
    ['data/a', false],
    [null, false],
  ])('recognizes %j as %s', (value, expected) => {
    expect(isBinding(value)).toBe(expected)
  })
})

describe('collectBindings', () => {
  it('finds bindings nested anywhere in the configuration', () => {
    const bindings = collectBindings({
      label: 'Entries',
      columns: [{search_quantity: 'entry_name'}],
      filters_locked: {
        'results.material.material_id': {
          $property: 'data/materials/material_key',
        },
      },
      dashboard: {
        widgets: [
          {title: {$property: 'data/materials', $expr: 'entries[0].id'}},
        ],
      },
    })

    expect(bindings).toEqual([
      {$property: 'data/materials/material_key'},
      {$property: 'data/materials', $expr: 'entries[0].id'},
    ])
  })

  it('returns nothing for a configuration without bindings', () => {
    expect(collectBindings({label: 'Entries', columns: []})).toEqual([])
  })
})

describe('resolveBindings', () => {
  it('replaces a binding with the archive value and keeps the rest as it is', () => {
    const {config, unresolved} = resolveBindings(
      {
        label: 'Entries',
        filters_locked: {
          'results.material.material_id': {
            $property: 'data/materials/material_key',
          },
        },
      },
      getValue,
    )

    expect(config).toEqual({
      label: 'Entries',
      filters_locked: {'results.material.material_id': 'abc123'},
    })
    expect(unresolved).toEqual([])
  })

  it.each([
    ['data/materials/n_entries', 7],
    ['data/materials/tags', ['a', 'b']],
  ])('preserves the type of %s', (path, expected) => {
    const {config} = resolveBindings({value: {$property: path}}, getValue)

    expect(config.value).toEqual(expected)
  })

  it('applies an expression to the value at the bound path', () => {
    const {config, unresolved} = resolveBindings(
      {value: {$property: 'data/materials', $expr: 'entries[*].id'}},
      getValue,
    )

    expect(config.value).toEqual(['one', 'two'])
    expect(unresolved).toEqual([])
  })

  it('reports a path that has no value instead of dropping it silently', () => {
    const {config, unresolved} = resolveBindings(
      {
        filters_locked: {
          'results.material.material_id': {$property: 'data/materials/missing'},
        },
      },
      getValue,
    )

    expect(unresolved).toEqual(['data/materials/missing'])
    expect(
      config.filters_locked['results.material.material_id'],
    ).toBeUndefined()
  })

  it('reports an expression that matches nothing', () => {
    const {unresolved} = resolveBindings(
      {value: {$property: 'data/materials', $expr: 'entries[0].missing'}},
      getValue,
    )

    expect(unresolved).toEqual(['data/materials'])
  })

  it('does not modify the given configuration', () => {
    const config = {
      filters_locked: {
        'results.material.material_id': {
          $property: 'data/materials/material_key',
        },
      },
    }

    resolveBindings(config, getValue)

    expect(config.filters_locked['results.material.material_id']).toEqual({
      $property: 'data/materials/material_key',
    })
  })
})
