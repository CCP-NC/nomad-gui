import {describe, expect, it} from 'vitest'

import {apiBase} from './config'
import {parseNomadUrl, refRelativeTo, refType, resolveNomadUrl} from './utils'

describe('archive API route references', () => {
  it.each([
    '/uploads/SomeUploadID/entries/SomeEntryID/archive/run/0/calculation/0/dos_electronic/0/energies',
    'uploads/SomeUploadID/entries/SomeEntryID/archive/run/0/calculation/0/dos_electronic/0/energies',
  ])('accepts %s', async (url) => {
    const result = await parseNomadUrl(url)
    expect(result.url).toBe(url)
    expect(result.relativeTo).toBe(refRelativeTo.deployment)
    expect(result.type).toBe(refType.archive)
    expect(result.uploadId).toBe('SomeUploadID')
    expect(result.entryId).toBe('SomeEntryID')
    expect(result.path).toBe(
      '/run/0/calculation/0/dos_electronic/0/energies',
    )
    expect(result.isResolved).toBe(false)

    const resolved = await resolveNomadUrl(url, apiBase)
    expect(resolved.isResolved).toBe(true)
    expect(resolved.deploymentUrl).toBe(apiBase)
  })
})
