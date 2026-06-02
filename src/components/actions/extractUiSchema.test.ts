import {RJSFSchema} from '@rjsf/utils'
import {describe, expect, it} from 'vitest'

import {extractUiSchema} from './extractUiSchema'

describe('extractUiSchema', () => {
  it('should return empty object for schema without uiSchema', () => {
    const schema: RJSFSchema = {
      type: 'object',
      properties: {
        name: {type: 'string'},
      },
    }
    expect(extractUiSchema(schema)).toEqual({})
  })

  it('should extract uiSchema from nested objects', () => {
    const schema = {
      type: 'object',
      properties: {
        name: {type: 'string'},
        description: {
          type: 'string',
          uiSchema: {
            'ui:widget': 'textarea',
            'ui:options': {rows: 5},
          },
        },
      },
    } as RJSFSchema
    expect(extractUiSchema(schema)).toEqual({
      description: {
        'ui:widget': 'textarea',
        'ui:options': {rows: 5},
      },
    })
  })

  it('should resolve $ref with $defs and extract uiSchema', () => {
    const schema = {
      type: 'object',
      properties: {
        settings: {$ref: '#/$defs/Settings'},
      },
      $defs: {
        Settings: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              uiSchema: {'ui:widget': 'textarea'},
            },
          },
        },
      },
    } as RJSFSchema
    expect(extractUiSchema(schema)).toEqual({
      settings: {
        query: {'ui:widget': 'textarea'},
      },
    })
  })

  it('should handle array items with $ref', () => {
    const schema = {
      type: 'object',
      properties: {
        entries: {
          type: 'array',
          items: {$ref: '#/$defs/Entry'},
        },
      },
      $defs: {
        Entry: {
          type: 'object',
          properties: {
            content: {
              type: 'string',
              uiSchema: {'ui:widget': 'textarea'},
            },
          },
        },
      },
    } as RJSFSchema
    expect(extractUiSchema(schema)).toEqual({
      entries: {
        items: {
          content: {'ui:widget': 'textarea'},
        },
      },
    })
  })

  it('should handle typical Pydantic schema with nested models', () => {
    const schema = {
      type: 'object',
      properties: {
        search_settings: {$ref: '#/$defs/SearchSettings'},
        output_settings: {$ref: '#/$defs/OutputSettings'},
      },
      $defs: {
        SearchSettings: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              uiSchema: {
                'ui:widget': 'textarea',
                'ui:options': {rows: 8},
                'ui:placeholder': "{'entry_type': 'ELNSample'}",
              },
            },
          },
        },
        OutputSettings: {
          type: 'object',
          properties: {
            compress: {
              type: 'boolean',
              uiSchema: {'ui:widget': 'checkbox'},
            },
          },
        },
      },
    } as RJSFSchema

    expect(extractUiSchema(schema)).toEqual({
      search_settings: {
        query: {
          'ui:widget': 'textarea',
          'ui:options': {rows: 8},
          'ui:placeholder': "{'entry_type': 'ELNSample'}",
        },
      },
      output_settings: {
        compress: {'ui:widget': 'checkbox'},
      },
    })
  })

  it('should handle edge cases without throwing', () => {
    // Empty schema
    expect(extractUiSchema({})).toEqual({})

    // hidden: true mapping
    const hiddenSchema = {
      type: 'object',
      properties: {
        secret: {
          type: 'string',
          hidden: true,
        },
      },
    } as RJSFSchema
    expect(extractUiSchema(hiddenSchema)).toEqual({
      secret: {
        'ui:widget': 'hidden',
      },
    })

    // Non-existent $ref
    expect(
      extractUiSchema({
        type: 'object',
        properties: {field: {$ref: '#/$defs/Missing'}},
      })
    ).toEqual({})

    // Null property value
    expect(() =>
      extractUiSchema({
        type: 'object',
        properties: {field: null as unknown as RJSFSchema},
      })
    ).not.toThrow()

    // Boolean schema
    expect(() =>
      extractUiSchema({
        type: 'object',
        properties: {field: true as unknown as RJSFSchema},
      })
    ).not.toThrow()
  })

  it('should not extract from anyOf/oneOf/allOf (known limitation)', () => {
    const schema = {
      type: 'object',
      properties: {
        field: {
          anyOf: [
            {type: 'string', uiSchema: {'ui:widget': 'textarea'}},
            {type: 'null'},
          ],
        },
      },
    } as RJSFSchema
    // Documents that anyOf is not traversed
    expect(extractUiSchema(schema)).toEqual({})
  })
})
