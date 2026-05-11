import {afterEach, describe, it, vi} from 'vitest'

import {expectNotForbiddenHead, expectNomadHead} from './-testutils'

import {Route} from './index'

describe('index Route Head', () => {
  const expectedTitle = 'NOMAD | FAIR Data Repository for Materials Science'
  const expectedDescription =
    'NOMAD is a FAIR data repository for materials science, enabling data management, sharing, analysis, and reuse via open, AI-ready tools.'
  const expectedUrl = 'https://nomad-lab.eu/prod/v1/gui/v2'
  const expectedImage = 'https://nomad-lab.eu/nomad-lab/assets/nomad.svg'

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns full metadata when production and NOT oasis', async () => {
    vi.stubGlobal('location', {href: 'https://nomad-lab.eu/prod/v1/gui/v2/'})
    const head = await Route.options.head?.({} as never)

    expectNomadHead(head, {
      title: expectedTitle,
      description: expectedDescription,
      url: expectedUrl,
      image: expectedImage,
      robots: 'index,follow,max-image-preview:large',
    })
  })

  it('throws error if oasis mode contains forbidden word NOMAD', async () => {
    vi.stubGlobal('location', {href: 'https://oasis.com/'})
    const head = await Route.options.head?.({} as never)

    expectNotForbiddenHead(head)
  })
})
