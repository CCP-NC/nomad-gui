import {RJSFSchema} from '@rjsf/utils'
import {describe, expect, it} from 'vitest'

import {ACTION_ASSET_REF_TYPE} from '../../hooks/useActions'
import {
  getActionAssetWidgetOptions,
  isActionAssetSchema,
} from './actionAssetSchema'

describe('actionAssetSchema', () => {
  it('detects backend ActionAssetRef schemas when optional metadata is not required', () => {
    const actionAssetRefSchema: RJSFSchema = {
      type: 'object',
      required: ['_nomad_type', 'filename'],
      properties: {
        _nomad_type: {type: 'string', const: ACTION_ASSET_REF_TYPE},
        filename: {type: 'string'},
        media_type: {anyOf: [{type: 'string'}, {type: 'null'}]},
        size: {anyOf: [{type: 'integer'}, {type: 'null'}]},
        sha256: {anyOf: [{type: 'string'}, {type: 'null'}]},
      },
    }

    const schema: RJSFSchema = {
      type: 'object',
      $defs: {
        ActionAssetRef: actionAssetRefSchema,
      },
      properties: {
        recording: {$ref: '#/$defs/ActionAssetRef'},
      },
    }

    const recordingSchema = schema.properties!.recording as RJSFSchema

    expect(isActionAssetSchema(recordingSchema, schema)).toBe(true)
    expect(getActionAssetWidgetOptions(recordingSchema, schema)).toEqual({
      marker: 'file-upload',
    })
  })
})
