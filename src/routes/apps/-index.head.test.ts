import {afterEach, describe, it, vi} from 'vitest'

import {expectNotForbiddenHead, expectNomadHead} from '../-testutils'

import {Route} from './index'

describe('apps Route Head', () => {
  const expectedTitle = 'NOMAD Apps'
  const expectedDescription =
    'Explore NOMAD Apps, offering interactive tools and tailored interfaces for specific materials science domains and workflows.'
  const expectedUrl = 'https://nomad-lab.eu/prod/v1/gui/v2/apps'
  const expectedImage = 'https://nomad-lab.eu/nomad-lab/assets/nomad.svg'

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns full metadata when production', async () => {
    vi.stubGlobal('location', {href: 'https://nomad-lab.eu/prod/v1/gui/v2/apps'})
    const head = await Route.options.head?.({} as never)

    expectNomadHead(head, {
      title: expectedTitle,
      description: expectedDescription,
      url: expectedUrl,
      image: expectedImage,
    })
  })

  it('throws error if oasis mode contains forbidden word NOMAD', async () => {
    vi.stubGlobal('location', {href: 'https://oasis.com/apps'})
    const head = await Route.options.head?.({} as never)

    expectNotForbiddenHead(head)
  })
})
