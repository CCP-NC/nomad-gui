import {describe, expect, it} from 'vitest'

import {formatReferenceAuthors} from './entryConnectivityHelpers'

describe('formatReferenceAuthors', () => {
  it('handles author values without a name', () => {
    expect(
      formatReferenceAuthors([
        {},
        {first_name: 'Ada', last_name: 'Lovelace'},
        {user_id: 'user-id'},
        'external-author-id',
      ]),
    ).toBe('Ada Lovelace, user-id, external-author-id')
  })
})
