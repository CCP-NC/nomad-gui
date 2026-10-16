import {vi} from 'vitest'

import {
  CustomType,
  PythonType,
  Quantity,
  Section,
  hdf5DataTypePackage,
  metainfoDataTypePackage,
  quantityMDef,
} from '../../../utils/metainfo'
import {
  ContainerKey,
  Primitives,
  createDynamicComponentSpec,
} from './dynamicComponents'

describe('createDynamicComponentSpec', () => {
  it.each([
    [
      'str',
      {type_kind: 'python', type_data: 'str'} satisfies Quantity['type'],
      'Text',
    ],
    [
      'bool',
      {type_kind: 'python', type_data: 'bool'} satisfies Quantity['type'],
      'Boolean',
    ],
    ...['float', 'int'].map((type) => {
      return [
        type,
        {
          type_kind: 'python',
          type_data: type as PythonType['type_data'],
        } satisfies Quantity['type'],
        'Numeral',
      ] as [string, PythonType, Primitives]
    }),
    [
      'numpy',
      {type_kind: 'numpy', type_data: 'float64'} satisfies Quantity['type'],
      'Numeral',
    ],
    [
      'Datetime',
      {
        type_kind: 'custom',
        type_data: `${metainfoDataTypePackage}.Datetime`,
      } satisfies Quantity['type'],
      'Datetime',
    ],
    [
      'URL',
      {
        type_kind: 'custom',
        type_data: `${metainfoDataTypePackage}.URL`,
      } satisfies Quantity['type'],
      'Link',
    ],
    [
      'JSON',
      {
        type_kind: 'custom',
        type_data: `${metainfoDataTypePackage}.JSON`,
      } satisfies Quantity['type'],
      'JsonData',
    ],
    ...['Capitalized', 'Bytes', 'Unit', 'Dimension'].map((type) => {
      return [
        type,
        {
          type_kind: 'custom',
          type_data: `${metainfoDataTypePackage}.${type}`,
        } satisfies Quantity['type'],
        'Text',
      ] as [string, CustomType, Primitives]
    }),
    // Custom types render by their underlying `type_dtype`, generically — no
    // per-type entry. Covers the nomad-simulations bounded numeric types.
    [
      'custom float dtype (m_float_bounded)',
      {
        type_kind: 'custom',
        type_data:
          'nomad_simulations.schema_packages.data_types.m_float_bounded',
        type_dtype: 'float',
      } satisfies Quantity['type'],
      'Numeral',
    ],
    [
      'custom int dtype (m_int_bounded)',
      {
        type_kind: 'custom',
        type_data: 'nomad_simulations.schema_packages.data_types.m_int_bounded',
        type_dtype: 'int',
      } satisfies Quantity['type'],
      'Numeral',
    ],
    [
      'custom numpy float dtype',
      {
        type_kind: 'custom',
        type_data: 'some.plugin.CustomFloat',
        type_dtype: 'float64',
      } satisfies Quantity['type'],
      'Numeral',
    ] as [string, CustomType, Primitives],
    [
      'Enum',
      {
        type_kind: 'enum',
        type_data: ['a', 'b', 'c'],
      } satisfies Quantity['type'],
      'EnumRadio',
    ],
    [
      'Enum',
      {
        type_kind: 'enum',
        type_data: Array(10).map((_, index) => `${index}`),
      } satisfies Quantity['type'],
      'EnumSelect',
    ],
    [
      'Reference',
      {
        type_kind: 'reference',
        type_data: {
          m_def: '/metainfo/...',
          m_ref: '/packages/0/section_definitions/0',
        } as unknown as Section,
      } satisfies Quantity['type'],
      'SectionReference',
    ],
    [
      'File',
      {
        type_kind: 'custom',
        type_data: `${metainfoDataTypePackage}.File`,
      } satisfies Quantity['type'],
      'FileReference',
    ],
    [
      'HDF5Reference',
      {
        type_kind: 'custom',
        type_data: `${hdf5DataTypePackage}.HDF5Reference`,
      } satisfies Quantity['type'],
      'HDF5Reference',
    ],
    [
      'HDF5Dataset',
      {
        type_kind: 'custom',
        type_data: `${hdf5DataTypePackage}.HDF5Dataset`,
      } satisfies Quantity['type'],
      'HDF5Reference',
    ],
  ])(
    'returns value with primitive for %s',
    (description, type, expectedPrimitive) => {
      const spec = createDynamicComponentSpec({
        m_def: quantityMDef,
        shape: [],
        name: 'test',
        type,
      } satisfies Quantity).component
      expect(Object.keys(spec.Value?.valueComponent as Primitives)[0]).toBe(
        expectedPrimitive,
      )
    },
  )

  it('maps ActionEditQuantity to ActionButton primitive', () => {
    const spec = createDynamicComponentSpec({
      m_def: quantityMDef,
      shape: [],
      name: 'trigger_action',
      type: {type_kind: 'python', type_data: 'bool'},
      m_annotations: {
        eln: [{component: 'ActionEditQuantity'}],
      },
    } satisfies Quantity).component

    expect(Object.keys(spec.Value?.valueComponent as Primitives)[0]).toBe(
      'ActionButton',
    )
  })

  it('throws for unknown type kind', () => {
    expect(
      () =>
        createDynamicComponentSpec({
          m_def: quantityMDef,
          shape: [],
          name: 'test',
          type: {type_kind: 'unknown', type_data: 'unknown'},
        } as unknown as Quantity).component,
    ).toThrow('Unknown quantity type kind unknown')
  })

  it('throws for unknown quantity python type', () => {
    expect(
      () =>
        createDynamicComponentSpec({
          m_def: quantityMDef,
          shape: [],
          name: 'test',
          type: {type_kind: 'python', type_data: 'unknown'},
        } as unknown as Quantity).component,
    ).toThrow('Unknown quantity python type unknown')
  })

  it('throws for unknown quantity custom type', () => {
    expect(
      () =>
        createDynamicComponentSpec({
          m_def: quantityMDef,
          shape: [],
          name: 'test',
          type: {type_kind: 'custom', type_data: 'unknown'},
        } as unknown as Quantity).component,
    ).toThrow('Unknown quantity custom type unknown')
  })

  it('throws for unknown custom type_dtype', () => {
    expect(
      () =>
        createDynamicComponentSpec({
          m_def: quantityMDef,
          shape: [],
          name: 'test',
          type: {
            type_kind: 'custom',
            type_data: 'some.plugin.Weird',
            type_dtype: 'weird',
          },
        } as unknown as Quantity).component,
    ).toThrow('Unknown quantity custom type_dtype weird')
  })

  it.each([
    ['python Value', [], 'python', 'Value'],
    ['numpy Value', [], 'numpy', 'Value'],
    ['List', ['*'], 'python', 'List'],
    ['Matrix', [2, 2], 'numpy', 'Matrix'],
    ['Vector', ['*'], 'numpy', 'Matrix'],
  ])(
    'returns the right container for the right shape %s',
    (description, shape, type, expectedContainerKey) => {
      const spec = createDynamicComponentSpec({
        m_def: quantityMDef,
        shape,
        name: 'test',
        type:
          type === 'python'
            ? {type_kind: 'python', type_data: 'float'}
            : {type_kind: 'numpy', type_data: 'float64'},
      } satisfies Quantity).component
      expect(spec[expectedContainerKey as ContainerKey]).toBeDefined()
    },
  )

  it.each([
    ['Value', [], 'python', undefined],
    ['List', ['*'], 'python', {CopyToClipboard: {title: 'Copy list as JSON'}}],
    [
      'Matrix',
      [2, 2],
      'numpy',
      {CopyToClipboard: {title: 'Copy matrix as JSON'}},
    ],
  ])(
    'makes values copyable and adds a group copy action for %s',
    (containerKey, shape, type, expectedContainerActions) => {
      const spec = createDynamicComponentSpec({
        m_def: quantityMDef,
        shape,
        name: 'test',
        type:
          type === 'python'
            ? {type_kind: 'python', type_data: 'float'}
            : {type_kind: 'numpy', type_data: 'float64'},
      } satisfies Quantity).component
      const container = spec[containerKey as ContainerKey]
      expect(container?.containerActions).toEqual(expectedContainerActions)
      expect(container?.valueComponent).toMatchObject({
        Numeral: {copyable: true},
      })
    },
  )

  it('keeps a copy action for JSON values', () => {
    const spec = createDynamicComponentSpec({
      m_def: quantityMDef,
      shape: [],
      name: 'test',
      type: {type_kind: 'custom', type_data: `${metainfoDataTypePackage}.JSON`},
    } satisfies Quantity).component
    expect(spec.Value?.valueComponent).toEqual({
      JsonData: {actions: {CopyToClipboard: {}}},
    })
  })

  it('maps ReferenceEditQuantity annotations to the SectionReference primitive', () => {
    const typeData = {
      m_def: '/metainfo/...',
      m_ref: '/packages/0/section_definitions/0',
    } as unknown as Section

    const spec = createDynamicComponentSpec({
      m_def: quantityMDef,
      shape: [],
      name: 'reference',
      type: {type_kind: 'reference', type_data: typeData},
      m_annotations: {
        eln: [
          {
            component: 'ReferenceEditQuantity',
          },
        ],
      },
    } satisfies Quantity).component

    expect(spec.Value?.valueComponent).toEqual({
      SectionReference: {
        sectionDefinition: '/metainfo/...',
        referencedDefinition: typeData,
        copyable: true,
      },
    })
  })

  it('passes showSectionLabel to section references', () => {
    const typeData = {m_def: '/metainfo/...'} as Section
    const spec = createDynamicComponentSpec({
      m_def: quantityMDef,
      shape: [],
      name: 'reference',
      type: {type_kind: 'reference', type_data: typeData},
      m_annotations: {
        eln: [{component: 'ReferenceEditQuantity', showSectionLabel: true}],
      },
    } satisfies Quantity).component

    expect(spec.Value?.valueComponent).toMatchObject({
      SectionReference: {showSectionLabel: true},
    })
  })

  it('maps QueryEditQuantity annotation props to the QueryEditQuantity primitive', () => {
    const spec = createDynamicComponentSpec({
      m_def: quantityMDef,
      shape: [],
      name: 'query_for_inputs',
      type: {type_kind: 'python', type_data: 'str'},
      m_annotations: {
        eln: [
          {
            component: 'QueryEditQuantity',
            props: {
              storeInArchive: true,
              maxData: 100,
            },
          },
        ],
      },
    } as unknown as Quantity).component

    expect(spec.Value?.valueComponent).toEqual({
      QueryEditQuantity: {
        storeInArchive: true,
        maxData: 100,
        copyable: true,
      },
    })
  })

  it('surfaces unsupported ELN component annotations with a warning fallback', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const spec = createDynamicComponentSpec({
      m_def: quantityMDef,
      shape: [],
      name: 'unsupported',
      type: {type_kind: 'python', type_data: 'str'},
      m_annotations: {
        eln: [
          {
            component: 'UnsupportedEditQuantity',
          },
        ],
      },
    } as unknown as Quantity).component

    expect(warn).toHaveBeenCalledWith(
      'Unsupported ELN component annotation: UnsupportedEditQuantity',
    )
    expect(spec.Value).toMatchObject({
      error: true,
      helperText: 'Unsupported ELN component: UnsupportedEditQuantity',
      valueComponent: {
        Text: {},
      },
    })

    warn.mockRestore()
  })

  it('maps EnumEditQuantity with suggestions on non-enum type to Autocomplete primitive', () => {
    const spec = createDynamicComponentSpec({
      m_def: quantityMDef,
      shape: [],
      name: 'str_suggestions',
      type: {type_kind: 'python', type_data: 'str'},
      m_annotations: {
        eln: [
          {
            component: 'EnumEditQuantity',
            props: {
              suggestions: ['Option 1', 'Option 2'],
            },
          },
        ],
      },
    } satisfies Quantity).component

    expect(spec.Value?.valueComponent).toMatchObject({
      Autocomplete: {
        values: ['Option 1', 'Option 2'],
        allowCustom: true,
      },
    })
  })

  it('allows custom values in validation for non-enum types with suggestions', () => {
    const quantity = {
      m_def: quantityMDef,
      shape: [],
      name: 'str_suggestions',
      type: {type_kind: 'python', type_data: 'str'},
      m_annotations: {
        eln: [
          {
            component: 'EnumEditQuantity',
            props: {
              suggestions: ['Option 1', 'Option 2'],
            },
          },
        ],
      },
    } satisfies Quantity

    const {validate} = createDynamicComponentSpec(quantity)
    const result = validate('Option 3')
    expect(result.error).toBeUndefined()
    expect(result.value).toBe('Option 3')
  })

  describe('BoolEditQuantity validation', () => {
    const boolQuantity = (annotation: Record<string, unknown> = {}) =>
      ({
        m_def: quantityMDef,
        shape: [],
        name: 'bool_quantity',
        type: {type_kind: 'python', type_data: 'bool'},
        m_annotations: {
          eln: [{component: 'BoolEditQuantity', ...annotation}],
        },
      }) satisfies Quantity

    it.each([
      ['without labels', {}],
      ['with labels', {boolean_labels: {true: 'Passed', false: 'Failed'}}],
    ])('accepts booleans and missing values %s', (_, annotation) => {
      const {validate} = createDynamicComponentSpec(boolQuantity(annotation))
      expect(validate(true)).toEqual({value: true})
      expect(validate(false)).toEqual({value: false})
      expect(validate(undefined)).toEqual({value: undefined})
      expect(validate(null)).toEqual({value: undefined})
    })

    it.each(['true', 1, 0, {}])('rejects non-boolean value %j', (value) => {
      const {validate} = createDynamicComponentSpec(boolQuantity())
      expect(validate(value).error).toBe(
        'Invalid type, expected boolean or undefined',
      )
    })
  })
})
