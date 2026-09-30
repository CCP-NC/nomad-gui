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

  it('resolves upload-relative entry references', async () => {
    const url = '/entries/SomeEntryID/archive#/run/0/calculation/1'
    const baseUrl = `${apiBase}/uploads/CurrentUpload/archive/CurrentEntry`

    const parsed = await parseNomadUrl(url)
    expect(parsed.url).toBe(url)
    expect(parsed.relativeTo).toBe(refRelativeTo.upload)
    expect(parsed.type).toBe(refType.archive)
    expect(parsed.entryId).toBe('SomeEntryID')
    expect(parsed.path).toBe('/run/0/calculation/1')
    expect(parsed.isResolved).toBe(false)

    const resolved = await resolveNomadUrl(url, baseUrl)
    expect(resolved.isResolved).toBe(true)
    expect(resolved.uploadId).toBe('CurrentUpload')
    expect(resolved.entryId).toBe('SomeEntryID')
    expect(resolved.path).toBe('/run/0/calculation/1')
  })

  it('temporarily recovers an entry reference from a legacy graph rewrite', async () => {
    const url =
      'uploads/CurrentUpload/entries/ParentEntry/archive/entries/OtherEntry/archive#/workflow2'
    const baseUrl = `${apiBase}/uploads/CurrentUpload/archive/ParentEntry`

    const resolved = await resolveNomadUrl(url, baseUrl)

    expect(resolved.uploadId).toBe('CurrentUpload')
    expect(resolved.entryId).toBe('OtherEntry')
    expect(resolved.path).toBe('/workflow2')
  })
})
