import {afterEach, describe, expect, it, vi} from 'vitest'

import {expectNomadHead, expectNotForbiddenHead} from '../-testutils'
import {ProjectNotFoundError} from '../../pages/project/ProjectRouteError'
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

describe('projectId Route loader', () => {
  it('throws ProjectNotFoundError when the upload is NOTFOUND', async () => {
    const loader = Route.options.loader as (context: {
      context: unknown
      params: {projectId: string}
    }) => Promise<unknown>

    await expect(
      loader({
        context: {
          queryClient: {
            ensureQueryData: async () => ({
              uploads: {
                '456': {m_errors: [{error_type: 'NOTFOUND'}]},
              },
            }),
          },
          api: {},
        },
        params: {projectId: '456'},
      }),
    ).rejects.toBeInstanceOf(ProjectNotFoundError)
  })
})
