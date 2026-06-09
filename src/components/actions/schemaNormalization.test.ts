import {RJSFSchema} from '@rjsf/utils'
import validator from '@rjsf/validator-ajv8'
import {describe, expect, it} from 'vitest'

import {ACTION_ASSET_REF_TYPE} from '../../hooks/useActions'
import {normalizeNullableAnyOfSchema} from './schemaNormalization'

describe('normalizeNullableAnyOfSchema', () => {
  it('preserves nullable ActionAssetRef fields', () => {
    const schema: RJSFSchema = {
      type: 'object',
      $defs: {
        ActionAssetRef: {
          type: 'object',
          required: ['_nomad_type', 'filename'],
          properties: {
            _nomad_type: {
              type: 'string',
              const: ACTION_ASSET_REF_TYPE,
            },
            filename: {type: 'string', title: 'Filename'},
          },
        },
      },
      properties: {
        audio_prompt: {
          accept: ['audio/*'],
          anyOf: [
            {$ref: '#/$defs/ActionAssetRef'},
            {type: 'null'},
          ],
          default: null,
          title: 'Audio prompt',
          'x-nomad-widget': 'audio-upload',
        } as RJSFSchema,
      },
    }

    const normalized = normalizeNullableAnyOfSchema(schema)
    const audioPrompt = normalized.properties?.audio_prompt as RJSFSchema

    expect(audioPrompt.anyOf).toHaveLength(2)
    expect(audioPrompt.default).toBeNull()
    expect(
      validator.validateFormData({audio_prompt: null}, normalized).errors,
    ).toEqual([])
  })

  it('still collapses ordinary nullable fields into direct inputs', () => {
    const schema: RJSFSchema = {
      type: 'object',
      properties: {
        comment: {
          anyOf: [{type: 'string'}, {type: 'null'}],
          default: null,
        },
      },
    }

    const normalized = normalizeNullableAnyOfSchema(schema)

    expect(normalized.properties?.comment).toEqual({type: 'string'})
  })
})
