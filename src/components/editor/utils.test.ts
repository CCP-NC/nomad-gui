import {EntryMetadataResponse} from '../../models/graphResponseModels'
import {Condition} from '../layout/ConditionItem'
import {LayoutItem} from '../layout/Layout'
import {Text} from '../layout/TextItem'
import defaultLayout from '../layout/layouts/default.json'
import simulationLayout from '../layout/layouts/simulation.json'
import {SubSection} from './SubSectionEditor'
import {
  addRequest,
  calculateRequestFromLayout,
  compileLayout,
  getSchemaNameAndVersion,
  mergeRequests,
  sectionRequest,
  sectionRequestContainer,
} from './utils'

describe('addRequest', () => {
  it('resolves all Green’s-function components and axes without unused tensors', () => {
    const layout = {type: 'greens_functions_electronic'} as LayoutItem
    addRequest(layout)
    const results = layout.request!.results as {
      properties: {
        electronic: {greens_functions_electronic: Record<string, unknown>}
      }
      method: {simulation: {dmft: string}}
    }
    const request = results.properties.electronic.greens_functions_electronic
    for (const field of [
      'tau',
      'matsubara_freq',
      'frequencies',
      'greens_function_tau',
      'greens_function_iw',
      'self_energy_iw',
      'greens_function_freq',
      'self_energy_freq',
    ]) {
      expect(request[field]).toEqual({m_request: {directive: 'resolved'}})
    }
    expect(request).not.toHaveProperty('hybridization_function_freq')
    expect(results.method.simulation.dmft).toBe('*')
  })

  it('requests resolved mean squared displacements', () => {
    const layout = {type: 'mean_squared_displacement'} as LayoutItem
    addRequest(layout)
    expect(layout.request).toEqual({
      results: {
        properties: {
          dynamical: {
            mean_squared_displacement: {m_request: {directive: 'resolved'}},
          },
        },
      },
    })
  })

  it('requests nested workflow descriptors while keeping link targets unresolved', () => {
    const layout = {type: 'workflow'} as LayoutItem

    addRequest(layout)

    const referenceRequest = {
      m_request: {
        directive: 'plain',
        always_rewrite_references: true,
      },
    }
    const linkRequest = {
      name: '*',
      section: referenceRequest,
    }
    expect(layout.request).toMatchObject({
      workflow2: {
        name: '*',
        inputs: linkRequest,
        outputs: linkRequest,
        tasks: {
          name: '*',
          section: referenceRequest,
          task: referenceRequest,
          inputs: linkRequest,
          outputs: linkRequest,
          tasks: {
            name: '*',
            section: referenceRequest,
            task: referenceRequest,
            inputs: linkRequest,
            outputs: linkRequest,
          },
        },
      },
    })
    expect(JSON.stringify(layout.request)).not.toContain('resolved')
  })
})

describe('calculateRequestFromLayout', async () => {
  it('adds quantities', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'quantity',
        property: 'test_quantity',
      },
      request,
    )
    expect(request).toEqual({...sectionRequestContainer, test_quantity: '*'})
  })
  it('adds nested quantities', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'container',
        children: [
          {
            type: 'quantity',
            property: 'nested/test_quantity1',
          },
          {
            type: 'quantity',
            property: 'nested/test_quantity2',
          },
        ],
      },
      request,
    )
    expect(request).toEqual({
      ...sectionRequestContainer,
      nested: {
        ...sectionRequestContainer,
        test_quantity1: '*',
        test_quantity2: '*',
      },
    })
  })
  it.each([[false], [true]])('adds subsections with repeats=%s', (repeats) => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'sub_section',
        property: 'nested',
        repeats,
      } as SubSection,
      request,
    )
    expect(request).toEqual({
      ...sectionRequestContainer,
      nested: {
        ...sectionRequest,
        m_request: {
          ...sectionRequest.m_request,
          depth: 2,
        },
      },
    })
  })

  it('uses depth=2 for root data subsection requests', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'sub_section',
        property: 'data',
      } as SubSection,
      request,
    )
    expect(request).toEqual({
      ...sectionRequestContainer,
      data: {
        ...sectionRequest,
        m_request: {
          ...sectionRequest.m_request,
          depth: 2,
        },
      },
    })
  })

  it('adds subsection navigation requests as lightweight section containers', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'subSectionNav',
        property: 'nested',
      } as LayoutItem,
      request,
    )
    expect(request).toEqual({
      ...sectionRequestContainer,
      nested: {...sectionRequestContainer},
    })
  })

  it('requests top-level data section without exclude for nested data properties', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'plot',
        property: 'data/figures',
      } as LayoutItem,
      request,
    )
    expect(request).toEqual({
      ...sectionRequestContainer,
      data: {
        ...sectionRequest,
        m_request: {
          ...sectionRequest.m_request,
          depth: 2,
        },
        figures: '*',
      },
    })
  })

  it('adds the archive data that app configuration bindings refer to', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'app',
        app: {
          filters_locked: {
            'results.material.material_id': {
              $property: 'data/materials/material_key',
            },
          },
        },
      } as unknown as LayoutItem,
      request,
    )
    expect(request).toEqual({
      ...sectionRequestContainer,
      data: {
        ...sectionRequest,
        m_request: {
          ...sectionRequest.m_request,
          depth: 2,
        },
        materials: {
          ...sectionRequestContainer,
          material_key: '*',
        },
      },
    })
  })

  it('requests a section for bindings that use an expression', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'app',
        app: {
          value: {$property: 'nested', $expr: 'entries[*].id', $depth: 3},
        },
      } as unknown as LayoutItem,
      request,
    )
    expect(request).toEqual({
      ...sectionRequestContainer,
      nested: {
        ...sectionRequest,
        m_request: {
          ...sectionRequest.m_request,
          depth: 3,
        },
      },
    })
  })

  it('adds nothing for an app configuration without bindings', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'app',
        app: {label: 'Entries', path: 'entries', category: 'All'},
      } as unknown as LayoutItem,
      request,
    )
    expect(request).toEqual({...sectionRequestContainer})
  })
})

describe('mergeRequests', () => {
  it.each([
    {
      description: 'should merge non-conflicting objects successfully',
      current: {a: 1, b: {c: 2}},
      request: {d: 3, b: {e: 4}},
      expected: {a: 1, b: {c: 2, e: 4}, d: 3},
    },
    {
      description: 'should merge when nested values are non-conflicting',
      current: {a: {b: {c: 1}}},
      request: {a: {b: {d: 2}}},
      expected: {a: {b: {c: 1, d: 2}}},
    },
    {
      description: 'should handle empty request objects',
      current: {a: 1, b: {c: 2}},
      request: {},
      expected: {a: 1, b: {c: 2}},
    },
    {
      description: 'should handle empty current objects',
      current: {},
      request: {a: 1, b: {c: 2}},
      expected: {a: 1, b: {c: 2}},
    },
    {
      description: 'should merge deeply nested non-conflicting objects',
      current: {a: {b: {c: {d: 1}}}},
      request: {a: {b: {c: {e: 2, f: {g: 3}}}}},
      expected: {a: {b: {c: {d: 1, e: 2, f: {g: 3}}}}},
    },
    {
      description: 'should throw an error on conflicting primitive values',
      current: {a: 1, b: 2},
      request: {b: 1},
      error:
        'Conflicting layout data requests for the same property. Conflict detected at path: b',
    },
    {
      description: 'should throw an error on conflicting nested values',
      current: {a: {b: {c: 1}}, x: {y: {z: 1}}},
      request: {a: {b: {c: 1}}, x: {y: {z: 2}}},
      error:
        'Conflicting layout data requests for the same property. Conflict detected at path: x.y.z',
    },
    {
      description: 'should throw an error for conflicts in arrays',
      current: {a: {b: [1, 2, 3]}},
      request: {a: {b: [1, 5, 6]}},
      error:
        'Conflicting layout data requests for the same property. Conflict detected at path: a.b.1',
    },
    {
      description:
        'should throw an error when a primitive is replaced with an object',
      current: {a: {b: 1}},
      request: {a: {b: {c: 2}}},
      error:
        'Conflicting layout data requests for the same property. Conflict detected at path: a.b',
    },
    {
      description:
        'should throw an error when an object is replaced with a primitive',
      current: {a: {b: {c: 2}}},
      request: {a: {b: 1}},
      error:
        'Conflicting layout data requests for the same property. Conflict detected at path: a.b',
    },
  ])('$description', ({current, request, expected, error}) => {
    if (error) {
      expect(() => mergeRequests(current, request)).toThrow(new Error(error))
    } else {
      mergeRequests(current, request)
      expect(current).toEqual(expected)
    }
  })
})

describe('compileLayout', () => {
  it.each([simulationLayout, defaultLayout])(
    'includes Green’s-function-only entries in the $id electronic section',
    (layout) => {
      for (const present of [false, true]) {
        const compiled = compileLayout(
          structuredClone(layout.overview) as LayoutItem,
          {
            quantities: present
              ? ['results.properties.electronic.greens_functions_electronic']
              : [],
          } as EntryMetadataResponse,
        ) as LayoutItem
        const request: Record<string, unknown> = {}
        calculateRequestFromLayout(compiled, request)
        expect(
          JSON.stringify(compiled).includes(
            "Green's functions and self-energy",
          ),
        ).toBe(present)
        expect(
          JSON.stringify(request).includes('greens_functions_electronic'),
        ).toBe(present)
      }
    },
  )

  it('includes MSD data only for simulations with dynamical properties', () => {
    for (const hasDisplacements of [false, true]) {
      const index = {
        quantities: [
          'results.method.simulation.program_name',
          ...(hasDisplacements
            ? ['results.properties.dynamical.mean_squared_displacement']
            : []),
        ],
      } as EntryMetadataResponse
      const compiled = compileLayout(
        structuredClone(simulationLayout.overview) as LayoutItem,
        index,
      ) as LayoutItem
      const request: Record<string, unknown> = {}
      calculateRequestFromLayout(compiled!, request)
      const properties = (
        request.results as {properties?: {dynamical?: unknown}}
      )?.properties
      expect(Boolean(properties?.dynamical)).toBe(hasDisplacements)
    }
  })

  it('should return undefined if layout is undefined', () => {
    expect(
      compileLayout(undefined, {} as EntryMetadataResponse),
    ).toBeUndefined()
  })

  it('should return undefined if index is undefined', () => {
    expect(
      compileLayout({type: 'text', content: 'Hello'}, undefined),
    ).toBeUndefined()
  })

  it('should return the layout unchanged if it is not a condition and has no children', () => {
    const layout = {type: 'text', content: 'Hello'} as Text
    const index = {} as EntryMetadataResponse
    expect(compileLayout(layout, index)).toEqual(layout)
  })

  it('should filter out condition layouts when query does not match', () => {
    const layout = {
      type: 'condition',
      query: {'entry.metadata.entry_id:any': ['test-id']},
      children: [{type: 'text', content: 'Will not be shown'}],
    } as Condition
    const index = {
      entry: {metadata: {entry_id: 'different-id'}},
    } as unknown as EntryMetadataResponse

    expect(compileLayout(layout, index)).toBeUndefined()
  })

  it('should include condition layouts when query matches', () => {
    const childLayout = [
      {type: 'text', text: 'Will be shown'},
      {type: 'text', text: 'Will also be shown'},
    ]
    const layout = {
      type: 'condition',
      query: {'entry.metadata.entry_id:any': ['test-id']},
      children: childLayout,
    } as Condition
    const index = {
      entry: {metadata: {entry_id: 'test-id'}},
    } as unknown as EntryMetadataResponse

    expect(compileLayout(layout, index)).toEqual(childLayout)
  })

  it('should recursively compile children in container layouts', () => {
    const layout = {
      type: 'container',
      children: [
        {type: 'text', content: 'First child'},
        {
          type: 'condition',
          query: {'entry.metadata.entry_id:any': ['test-id']},
          children: [
            {type: 'text', content: 'Matching child'},
            {type: 'text', content: 'Another matching child'},
          ],
        },
        {
          type: 'condition',
          query: {'entry.metadata.entry_id:any': ['different-id']},
          children: [{type: 'text', content: 'Non-matching child'}],
        },
      ],
    } as LayoutItem

    const index = {
      entry: {metadata: {entry_id: 'test-id'}},
    } as unknown as EntryMetadataResponse

    expect(compileLayout(layout, index)).toEqual({
      type: 'container',
      children: [
        {type: 'text', content: 'First child'},
        {type: 'text', content: 'Matching child'},
        {type: 'text', content: 'Another matching child'},
      ],
    })
  })

  it('should handle complex nested structures with conditions', () => {
    const layout = {
      type: 'container',
      children: [
        {
          type: 'condition',
          query: {'entry.metadata.entry_name:any': ['test-name']},
          children: [
            {
              type: 'container',
              children: [
                {type: 'text', text: 'Nested text'},
                {
                  type: 'condition',
                  query: {'entry.metadata.entry_id:any': ['test-id']},
                  children: [{type: 'band_structure_electronic'}],
                },
              ],
            },
          ],
        },
        {type: 'material'},
      ],
    } as LayoutItem

    const index = {
      entry: {
        metadata: {
          entry_name: 'test-name',
          entry_id: 'test-id',
        },
      },
    } as unknown as EntryMetadataResponse

    const compiled = compileLayout(layout, index)

    expect(compiled).toEqual({
      type: 'container',
      children: [
        {
          type: 'container',
          children: [
            {type: 'text', text: 'Nested text'},
            {
              type: 'band_structure_electronic',
              request: {
                results: {
                  properties: {
                    electronic: {
                      band_structure_electronic: {
                        segment: {
                          m_request: {
                            directive: 'resolved',
                            exclude: ['occupations'],
                          },
                        },
                        reciprocal_cell: {
                          m_request: {
                            directive: 'resolved',
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          ],
        },
        {
          type: 'material',
          request: {
            results: {
              material: '*',
            },
          },
        },
      ],
    })
  })
})

describe('getSchemaNameAndVersion', () => {
  it('parses name and version', () => {
    expect(getSchemaNameAndVersion('mySchema@1.0')).toEqual({
      name: 'mySchema',
      version: '1.0',
    })
  })

  it('returns undefined version when no @ is present', () => {
    expect(getSchemaNameAndVersion('mySchema')).toEqual({
      name: 'mySchema',
      version: undefined,
    })
  })

  it('returns empty version when version part is empty', () => {
    expect(getSchemaNameAndVersion('mySchema@')).toEqual({
      name: 'mySchema',
      version: '',
    })
  })

  it('uses only the first @ as the separator', () => {
    expect(getSchemaNameAndVersion('my@Schema@2.0')).toEqual({
      name: 'my',
      version: 'Schema@2.0',
    })
  })

  it('throws on empty string', () => {
    expect(() => getSchemaNameAndVersion('')).toThrow(
      'Schema identifier must not be empty',
    )
  })

  it('throws when name is empty (starts with @)', () => {
    expect(() => getSchemaNameAndVersion('@1.0')).toThrow(
      'Schema identifier "@1.0" has an empty name',
    )
  })
})
