import {describe, expect, it, vi} from 'vitest'

import {mockArchive} from '../components/archive/archive.helper'
import {getArchiveQuery} from './queries'

describe('getArchiveQuery', () => {
  it('uses local unsaved subsection data instead of refetching missing indexed paths', async () => {
    const archive = mockArchive({
      data: {
        m_def: {
          name: 'EntryArchive',
          all_properties: {},
        },
        data: {
          m_def: {
            name: 'Data',
            all_properties: {},
          },
          components: [
            {
              m_def: {
                name: 'Component',
                all_properties: {},
              },
            },
          ],
        },
      },
      changes: [
        {
          action: 'upsert',
          path: 'data/components/0',
          new_value: {
            m_def: {
              name: 'Component',
              all_properties: {},
            },
          },
        },
      ],
    })
    const api = {
      graph: vi.fn(),
    }

    const result = await getArchiveQuery(
      api as never,
      'entryId',
      'data/components/0',
    ).queryFn()

    expect(api.graph).not.toHaveBeenCalled()
    expect(result).toEqual({
      entries: {
        entryId: {
          archive: archive.getValue(''),
        },
      },
    })
  })
})
