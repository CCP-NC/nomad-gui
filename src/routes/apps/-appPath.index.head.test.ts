import {afterEach, describe, it, vi} from 'vitest'

import {expectNotForbiddenHead, expectNomadHead} from '../-testutils'

import {Route} from './$appPath.index'

describe('$appPath Route Head', () => {
  const params = {appPath: 'myapp'}
  const appLabel = 'My Amazing App'
  const expectedTitle = `NOMAD App - ${appLabel}`
  const expectedDescription = `Explore the ${appLabel} app on the NOMAD platform. Tailored interfaces for materials science workflows.`
  const expectedUrl = `https://nomad-lab.eu/prod/v1/gui/v2/apps/${params.appPath}`
  const expectedImage = 'https://nomad-lab.eu/nomad-lab/assets/nomad.svg'

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns full metadata with loader app label when production', async () => {
    vi.stubGlobal('location', {
      href: `https://nomad-lab.eu/prod/v1/gui/v2/apps/${params.appPath}`,
    })
    const head = await Route.options.head?.({
      params,
      loaderData: {
        app: {
          label: appLabel,
        },
      } as never,
    } as never)

    expectNomadHead(head, {
      title: expectedTitle,
      description: expectedDescription,
      url: expectedUrl,
      image: expectedImage,
    })
  })

  it('throws error if oasis mode contains forbidden word NOMAD', async () => {
    vi.stubGlobal('location', {
      href: `https://oasis.com/apps/${params.appPath}`,
    })
    const head = await Route.options.head?.({
      params,
      loaderData: {
        app: {
          label: appLabel,
        },
      } as never,
    } as never)

    expectNotForbiddenHead(head)
  })
})
