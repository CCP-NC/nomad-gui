import {afterEach, describe, it, vi} from 'vitest'

import {expectNotForbiddenHead, expectNomadHead} from '../-testutils'

import {Route} from './$projectId'

describe('projectId Route Head', () => {
  const params = {projectId: '456'}
  const projectName = 'Published Project'
  const expectedTitle = `NOMAD Project - ${projectName}`
  const expectedDescription = `Explore the NOMAD Project: ${projectName}. Access materials science data and research outputs.`
  const expectedUrl = `https://nomad-lab.eu/prod/v1/gui/v2/projects/${params.projectId}`
  const expectedImage = 'https://nomad-lab.eu/nomad-lab/assets/nomad.svg'

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns full metadata when published and production', async () => {
    vi.stubGlobal('location', {
      href: `https://nomad-lab.eu/prod/v1/gui/v2/projects/${params.projectId}`,
    })
    const head = await Route.options.head?.({
      params,
      loaderData: {
        uploads: {
          '456': {
            published: true,
            upload_name: projectName,
          },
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
      href: `https://oasis.com/projects/${params.projectId}`,
    })
    const head = await Route.options.head?.({
      params,
      loaderData: {
        uploads: {
          '456': {
            published: true,
            upload_name: projectName,
          },
        },
      } as never,
    } as never)

    expectNotForbiddenHead(head)
  })
})
