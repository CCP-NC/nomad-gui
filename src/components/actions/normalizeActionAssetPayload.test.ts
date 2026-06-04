import {RJSFSchema} from '@rjsf/utils'
import {describe, expect, it} from 'vitest'

import {ACTION_ASSET_REF_TYPE} from '../../hooks/useActions'
import {withActionAssetWidget} from './actionAssetSchema'
import {normalizeActionAssetPayload} from './normalizeActionAssetPayload'

const assetRef = {
  _nomad_type: ACTION_ASSET_REF_TYPE,
  filename: 'asset.png',
  media_type: 'image/png',
  size: 12,
}

describe('normalizeActionAssetPayload', () => {
  it('injects uploaded refs by full field path for nested asset fields', () => {
    const schema: RJSFSchema = {
      type: 'object',
      properties: {
        metadata: {
          type: 'object',
          properties: {
            image_file: withActionAssetWidget(
              {
                type: 'object',
                properties: {
                  filename: {type: 'string'},
                  media_type: {type: 'string'},
                  size: {type: 'number'},
                },
              },
              'image-upload',
            ),
          },
        },
      },
    }

    const normalized = normalizeActionAssetPayload(
      schema,
      {metadata: {}},
      {'metadata.image_file': assetRef},
    ) as Record<string, unknown>

    expect(normalized).toEqual({
      metadata: {
        image_file: assetRef,
      },
    })
  })

  it('finds nested action asset refs inside form data recursively', () => {
    const schema: RJSFSchema = {
      type: 'object',
      properties: {
        image_file: withActionAssetWidget(
          {
            type: 'object',
          },
          'file-upload',
        ),
      },
    }

    const normalized = normalizeActionAssetPayload(
      schema,
      {image_file: {some_wrapper: assetRef}},
      {},
    )

    expect(normalized).toEqual({
      image_file: assetRef,
    })
  })

  it('does not treat unmarked lookalikes as action asset refs', () => {
    const schema: RJSFSchema = {
      type: 'object',
      properties: {
        image_file: withActionAssetWidget(
          {
            type: 'object',
          },
          'image-upload',
        ),
      },
    }

    const normalized = normalizeActionAssetPayload(
      schema,
      {
        image_file: {
          some_wrapper: {
            filename: 'asset-lookalike.png',
            media_type: 'image/png',
            size: 12,
          },
        },
      },
      {},
    )

    expect(normalized).toEqual({
      image_file: {
        some_wrapper: {
          filename: 'asset-lookalike.png',
          media_type: 'image/png',
          size: 12,
        },
      },
    })
  })
})
